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

// Upload to tmpfiles for 1-click browser direct download link
console.log(`[Upload] Generating direct 1-click download link via tmpfiles.org...`);
let directUrl = '';
const tmpResult = spawnSync(
  'curl.exe',
  ['-s', '-F', `file=@${apkPath}`, 'https://tmpfiles.org/api/v1/upload'],
  { encoding: 'utf8', windowsHide: true },
);

if (tmpResult.stdout) {
  try {
    const tmpJson = JSON.parse(tmpResult.stdout);
    if (tmpJson.status === 'success' && tmpJson.data?.url) {
      directUrl = tmpJson.data.url.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
      console.log(`✅ [Direct Download URL]: ${directUrl}`);
    }
  } catch {
    console.log(`[Upload] Note: tmpfiles link generation skipped or timed out.`);
  }
}

const caption = `🚀 <b>Wakeru / TripSplit Android Release v1.1.0</b>
━━━━━━━━━━━━━━━━━━━━━
📱 <b>Package:</b> <code>com.wakeru.tripsplit</code>
📦 <b>File:</b> <code>TripSplit-Release-v1.1.0.apk</code> (${sizeMb} MB)
🕒 <b>Built:</b> ${dateStr} at ${timeStr}
⚡ <b>Architecture:</b> <code>arm64-v8a</code> (Release Signed)
🌿 <b>Git Commit:</b> <code>cc0cb2c</code> (main)

✨ <b>Key Updates in this Build:</b>
• 🗺️ <b>Map Bottom Sheet Dragging Fixed:</b> Removed pan gesture conflict. Smooth vertical drag upward/downward on itinerary bottom sheet + tap handle to toggle.
• 🎫 <b>Itinerary Reservation Sync Fixed:</b> Defensive coordinate sanitization preventing schema CastError when syncing bookings to travel plans.
• 🏢 <b>Full Vendor Ecosystem:</b> Vendor dashboard, business inspection modal, booking approvals/declines, and live lead tracking.
• 🎨 <b>Appearance & Themes:</b> Curated luxury palettes (Travo, Tide, Eco) with guaranteed AAA contrast ratio and font safety.
• 📱 <b>Offline Voucher Vault:</b> Offline-first QR vouchers and reservation wallet.
${directUrl ? `\n📥 <b>Direct Download Link:</b>\n${directUrl}` : ''}

<i>Ready for direct installation on Android smartphone!</i>`;

// Send a status message to Telegram first to notify user immediately
console.log(`[Telegram] Sending notification message...`);
spawnSync(
  'curl.exe',
  [
    '-s',
    '-F',
    `chat_id=${targetChat}`,
    '-F',
    `text=${caption}`,
    '-F',
    'parse_mode=HTML',
    `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`,
  ],
  { encoding: 'utf8', windowsHide: true },
);

// Upload APK document directly to Telegram
console.log(`[Telegram] Uploading APK document file (${sizeMb} MB) to Telegram...`);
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
    `document=@${apkPath};filename=TripSplit-Release-v1.1.0.apk`,
    '-F',
    `caption=TripSplit Release v1.1.0 (Built ${dateStr} ${timeStr})`,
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
} catch (e) {
  console.error(
    `❌ [Telegram] Failed to parse API response:`,
    curlResult.stdout || curlResult.stderr,
  );
  process.exit(1);
}
