import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Load .env.local
function loadEnv() {
  const envPath = path.join(rootDir, '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const [key, ...rest] = trimmed.split('=');
      if (key && rest.length > 0) {
        process.env[key.trim()] = rest
          .join('=')
          .trim()
          .replace(/^["']|["']$/g, '');
      }
    }
  }
}

loadEnv();

const BOT_TOKEN =
  process.env.TELEGRAM_BOT_TOKEN || '8916221005:AAHD_hZiXtRe3Oo99BnXLkkOGSQPYV7e2y4';

// Target can be supplied via argument, TELEGRAM_CHANNEL_ID, or defaults to TELEGRAM_CHAT_ID (User DM)
const targetChat =
  process.argv[2] || process.env.TELEGRAM_CHANNEL_ID || process.env.TELEGRAM_CHAT_ID || '895863447';

const apkPath = path.resolve(
  rootDir,
  'apps/mobile/android/app/build/outputs/apk/release/app-release.apk',
);

if (!fs.existsSync(apkPath)) {
  console.error(`[ERROR] APK file not found at: ${apkPath}`);
  process.exit(1);
}

const stats = fs.statSync(apkPath);
const sizeMb = (stats.size / (1024 * 1024)).toFixed(2);

console.log(`[Telegram] Found release APK at: ${apkPath}`);
console.log(`[Telegram] Size: ${sizeMb} MB (${stats.size} bytes)`);
console.log(`[Telegram] Target Chat/Channel ID: ${targetChat}`);

const now = new Date();
const timeStr = now.toLocaleTimeString('en-US', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});
const dateStr = now.toLocaleDateString('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
});

const caption = `🚀 <b>Wakeru / TripSplit Android Release Build</b>
━━━━━━━━━━━━━━━━━━━━━
📱 <b>Package:</b> <code>com.wakeru.tripsplit</code>
📦 <b>File:</b> <code>app-release.apk</code> (${sizeMb} MB)
🕒 <b>Built:</b> ${dateStr} at ${timeStr}
⚡ <b>Architecture:</b> <code>arm64-v8a</code> (Release Signed)
🌿 <b>Git Branch:</b> <code>fix/vendor-booking-and-trips-audit</code>

✨ <b>Included Highlights:</b>
• 🛎️ <b>Vendor Bookings & Instant Approval:</b> Prominent "✓ Accept & Confirm" / "✕ Decline" buttons for merchant reviews
• 🔔 <b>Real Android Push Notifications:</b> High-priority notifications via @notifee for booking requests & confirmations
• 📜 <b>Explore UI & Gesture Unlock:</b> Curated card feed default + failOffsetY gesture unlock for smooth vertical scrolling
• 🎫 <b>Auto-Booking Sync:</b> Auto-adds hotel/activity bookings into Trip Itinerary
• 🎴 <b>High-Vibe Story Deck:</b> Living Expedition Card & Travel Mood Story Rail
• ⚡ <b>Pure React Native 0.86:</b> Hermes Engine & TurboModules enabled

<i>Ready for direct installation on Android smartphone!</i>`;

console.log(`[Telegram] Uploading via curl.exe to handle large 46.6MB multipart stream cleanly...`);

const curlResult = spawnSync(
  'curl.exe',
  [
    '--connect-timeout',
    '60',
    '--max-time',
    '900',
    '-s',
    '-F',
    `chat_id=${targetChat}`,
    '-F',
    `document=@${apkPath};filename=TripSplit-Release-v1.0.apk`,
    '-F',
    `caption=${caption}`,
    '-F',
    'parse_mode=HTML',
    `https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`,
  ],
  {
    encoding: 'utf8',
    windowsHide: true,
  },
);

if (curlResult.error) {
  console.error(`❌ [Telegram] curl execution error:`, curlResult.error.message);
  process.exit(1);
}

try {
  const json = JSON.parse(curlResult.stdout);
  if (!json.ok) {
    console.error(`❌ [Telegram] API Error: ${json.description} (Code ${json.error_code})`);
    process.exit(1);
  }
  console.log(`✅ [Telegram] APK successfully delivered! Message ID: ${json.result?.message_id}`);

  // Also upload to tmpfiles for 1-click browser download link
  console.log(`[Upload] Generating direct 1-click download link via tmpfiles.org...`);
  const tmpResult = spawnSync(
    'curl.exe',
    ['-s', '-F', `file=@${apkPath}`, 'https://tmpfiles.org/api/v1/upload'],
    { encoding: 'utf8', windowsHide: true },
  );

  if (tmpResult.stdout) {
    try {
      const tmpJson = JSON.parse(tmpResult.stdout);
      if (tmpJson.status === 'success' && tmpJson.data?.url) {
        const directUrl = tmpJson.data.url.replace(
          'https://tmpfiles.org/',
          'https://tmpfiles.org/dl/',
        );
        console.log(`✅ [Direct Download URL]: ${directUrl}`);
      }
    } catch {
      // Non-fatal
    }
  }
} catch (e) {
  console.error(
    `❌ [Telegram] Failed to parse API response:`,
    curlResult.stdout || curlResult.stderr,
  );
  process.exit(1);
}
