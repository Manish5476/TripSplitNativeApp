import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

async function main() {
  const caption = `🚀 <b>Wakeru / TripSplit Android Release v1.1.0</b>
━━━━━━━━━━━━━━━━━━━━━
📱 <b>Package:</b> <code>com.wakeru.tripsplit</code>
📦 <b>File:</b> <code>TripSplit-Release-v1.1.0.apk</code> (${sizeMb} MB)
🕒 <b>Built:</b> ${dateStr} at ${timeStr}
⚡ <b>Architecture:</b> <code>arm64-v8a</code>
🛡️ <b>Delivery:</b> Direct Telegram document (no external tmp mirrors)

<i>APK attached directly in next message.</i>`;

  // 1. Send status message to Telegram first
  console.log(`[Telegram] Sending notification message...`);
  try {
    const msgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: targetChat,
        text: caption,
        parse_mode: 'HTML',
      }),
    });
    const msgJson = await msgRes.json();
    if (msgJson.ok) {
      console.log(
        `✅ [Telegram] Notification message sent! Message ID: ${msgJson.result?.message_id}`,
      );
    } else {
      console.error(`⚠️ [Telegram] Notification message warning: ${msgJson.description}`);
    }
  } catch (err) {
    console.error(`⚠️ [Telegram] Notification send error:`, err.message);
  }

  // 2. Upload APK document directly to Telegram using Node native fetch (OpenSSL)
  console.log(`[Telegram] Uploading APK document file (${sizeMb} MB) directly to Telegram...`);
  try {
    const blob = await fs.openAsBlob(apkPath);
    const form = new FormData();
    form.append('chat_id', targetChat);
    form.append('document', blob, 'TripSplit-Release-v1.1.0.apk');
    form.append(
      'caption',
      `TripSplit Release v1.1.0 (${dateStr} ${timeStr}) - Core v1.0 + Admin Flags`,
    );

    const docRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendDocument`, {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(600000), // 10 minutes timeout
    });

    const docJson = await docRes.json();
    if (docJson.ok) {
      console.log(
        `✅ [Telegram] APK file successfully delivered! Message ID: ${docJson.result?.message_id}`,
      );
    } else {
      console.error(`❌ [Telegram] API Error: ${docJson.description} (Code ${docJson.error_code})`);
      process.exitCode = 1;
    }
  } catch (err) {
    console.error(`❌ [Telegram] Document upload error:`, err.message);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Fatal error in script:', err);
  process.exit(1);
});
