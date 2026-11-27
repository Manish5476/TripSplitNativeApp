# Render + Firebase verification email setup

The API already binds to Render's `PORT` environment variable on `0.0.0.0`.
Do not set a fixed port in Render; the existing server code uses Render's value.

Set these Render environment variables:

- `FIREBASE_SERVICE_ACCOUNT_JSON`: the complete service-account JSON for the **same Firebase project** used by the mobile app. Add it as a secret.
- `FIREBASE_AUTH_ACTION_URL`: `https://www.wakeru.net/auth/action` (or the actual HTTPS page that handles the action code).
- `WEB_URL`: `https://www.wakeru.net`.

Then, in Firebase Console, open **Authentication → Settings → Authorized domains**
and add `www.wakeru.net`. The domain portion of `FIREBASE_AUTH_ACTION_URL` must
be on that list. The action page must process Firebase's `mode` and `oobCode`
parameters; otherwise a generated link cannot verify the user.

The API now retries only transient Firebase failures, returns a clear `503` if
the provider remains unavailable, and refuses a production boot without Firebase
Admin credentials. It deliberately does not try a `firebaseapp.com` URL as a
continue URL: Firebase does not permit default Hosting domains for that purpose.
