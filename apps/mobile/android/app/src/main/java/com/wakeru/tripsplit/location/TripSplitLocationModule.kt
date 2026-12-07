package com.wakeru.tripsplit.location

import android.Manifest
import android.content.Context
import android.content.pm.PackageManager
import android.location.Location
import android.location.LocationListener
import android.location.LocationManager
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.core.content.ContextCompat
import androidx.core.location.LocationManagerCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.WritableMap
import java.util.concurrent.atomic.AtomicBoolean

class TripSplitLocationModule(reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "TripSplitLocationModule"

    private fun hasLocationPermission(): Boolean {
        val ctx = reactApplicationContext
        val fine = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_FINE_LOCATION)
        val coarse = ContextCompat.checkSelfPermission(ctx, Manifest.permission.ACCESS_COARSE_LOCATION)
        return fine == PackageManager.PERMISSION_GRANTED || coarse == PackageManager.PERMISSION_GRANTED
    }

    private fun toWritableLocation(loc: Location): WritableMap {
        val coords = Arguments.createMap().apply {
            putDouble("latitude", loc.latitude)
            putDouble("longitude", loc.longitude)
            if (loc.hasAltitude()) putDouble("altitude", loc.altitude) else putNull("altitude")
            if (loc.hasAccuracy()) putDouble("accuracy", loc.accuracy.toDouble()) else putNull("accuracy")
            putNull("altitudeAccuracy")
            if (loc.hasBearing()) putDouble("heading", loc.bearing.toDouble()) else putNull("heading")
            if (loc.hasSpeed()) putDouble("speed", loc.speed.toDouble()) else putNull("speed")
        }
        return Arguments.createMap().apply {
            putMap("coords", coords)
            putDouble("timestamp", loc.time.toDouble())
        }
    }

    private fun pickFreshestLocation(locationManager: LocationManager, maxAgeMs: Long): Location? {
        if (!hasLocationPermission()) return null
        val providers = listOf(
            LocationManager.GPS_PROVIDER,
            LocationManager.NETWORK_PROVIDER,
            LocationManager.PASSIVE_PROVIDER
        )
        var best: Location? = null
        val now = System.currentTimeMillis()
        for (provider in providers) {
            try {
                if (!locationManager.isProviderEnabled(provider) && provider != LocationManager.PASSIVE_PROVIDER) {
                    continue
                }
                @Suppress("MissingPermission")
                val candidate = locationManager.getLastKnownLocation(provider) ?: continue
                if (maxAgeMs > 0 && now - candidate.time > maxAgeMs) {
                    continue
                }
                if (best == null || candidate.time > best.time) {
                    best = candidate
                }
            } catch (_: SecurityException) {
            } catch (_: IllegalArgumentException) {
            }
        }
        return best
    }

    @ReactMethod
    fun getLastKnownPosition(maxAgeMs: Double, promise: Promise) {
        if (!hasLocationPermission()) {
            promise.reject("LOCATION_PERMISSION_DENIED", "Location permission has not been granted")
            return
        }
        val lm = reactApplicationContext.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (lm == null) {
            promise.reject("LOCATION_UNAVAILABLE", "LocationManager unavailable on device")
            return
        }
        val best = pickFreshestLocation(lm, if (maxAgeMs > 0) maxAgeMs.toLong() else 300_000L)
        if (best != null) {
            promise.resolve(toWritableLocation(best))
        } else {
            promise.resolve(null)
        }
    }

    @ReactMethod
    fun getCurrentPosition(highAccuracy: Boolean, timeoutMs: Double, promise: Promise) {
        if (!hasLocationPermission()) {
            promise.reject("LOCATION_PERMISSION_DENIED", "Location permission has not been granted")
            return
        }
        val lm = reactApplicationContext.getSystemService(Context.LOCATION_SERVICE) as? LocationManager
        if (lm == null) {
            promise.reject("LOCATION_UNAVAILABLE", "LocationManager unavailable on device")
            return
        }
        if (!LocationManagerCompat.isLocationEnabled(lm)) {
            promise.reject("LOCATION_SERVICES_DISABLED", "Device location services / GPS are turned off")
            return
        }

        val freshnessWindowMs = if (highAccuracy) 15_000L else 60_000L
        val freshFix = pickFreshestLocation(lm, freshnessWindowMs)
        if (freshFix != null) {
            promise.resolve(toWritableLocation(freshFix))
            return
        }

        val candidateProviders = mutableListOf<String>()
        if (highAccuracy && lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            candidateProviders.add(LocationManager.GPS_PROVIDER)
        }
        if (lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER)) {
            candidateProviders.add(LocationManager.NETWORK_PROVIDER)
        }
        if (!highAccuracy && lm.isProviderEnabled(LocationManager.GPS_PROVIDER)) {
            candidateProviders.add(LocationManager.GPS_PROVIDER)
        }

        if (candidateProviders.isEmpty()) {
            val fallbackLast = pickFreshestLocation(lm, 300_000L)
            if (fallbackLast != null) {
                promise.resolve(toWritableLocation(fallbackLast))
            } else {
                promise.reject("LOCATION_UNAVAILABLE", "No active GPS or network location provider available")
            }
            return
        }

        val mainHandler = Handler(Looper.getMainLooper())
        val settled = AtomicBoolean(false)
        lateinit var listener: LocationListener
        val effectiveTimeout = timeoutMs.toLong().coerceIn(2_000L, 30_000L)

        val timeoutRunnable = Runnable {
            if (settled.compareAndSet(false, true)) {
                try {
                    lm.removeUpdates(listener)
                } catch (_: Exception) {
                }
                val fallback = pickFreshestLocation(lm, 300_000L)
                if (fallback != null) {
                    promise.resolve(toWritableLocation(fallback))
                } else {
                    promise.reject("LOCATION_TIMEOUT", "Timed out waiting for a GPS fix")
                }
            }
        }

        listener = object : LocationListener {
            override fun onLocationChanged(location: Location) {
                if (settled.compareAndSet(false, true)) {
                    mainHandler.removeCallbacks(timeoutRunnable)
                    try {
                        lm.removeUpdates(this)
                    } catch (_: Exception) {
                    }
                    promise.resolve(toWritableLocation(location))
                }
            }

            @Deprecated("Deprecated in Android Q")
            override fun onStatusChanged(provider: String?, status: Int, extras: Bundle?) {}
            override fun onProviderEnabled(provider: String) {}
            override fun onProviderDisabled(provider: String) {}
        }

        mainHandler.post {
            try {
                for (provider in candidateProviders) {
                    @Suppress("MissingPermission")
                    lm.requestLocationUpdates(provider, 0L, 0f, listener, Looper.getMainLooper())
                }
                mainHandler.postDelayed(timeoutRunnable, effectiveTimeout)
            } catch (e: SecurityException) {
                if (settled.compareAndSet(false, true)) {
                    mainHandler.removeCallbacks(timeoutRunnable)
                    promise.reject("LOCATION_PERMISSION_DENIED", e.message, e)
                }
            } catch (e: Exception) {
                if (settled.compareAndSet(false, true)) {
                    mainHandler.removeCallbacks(timeoutRunnable)
                    promise.reject("LOCATION_UNAVAILABLE", e.message, e)
                }
            }
        }
    }
}
