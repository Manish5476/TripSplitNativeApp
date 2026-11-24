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

// Helper for temporary upload mirror
async function uploadToLitterbox() {
  try {
    console.log('[Mirror] Uploading to Litterbox (Catbox) mirror for 1-click download...');
    const blob = await fs.openAsBlob(apkPath);
    const form = new FormData();
    form.append('reqtype', 'fileupload');
    form.append('time', '72h');
    form.append('fileToUpload', blob, 'TripSplit-Release-v1.1.0.apk');

    const res = await fetch('https://litterbox.catbox.moe/resources/internals/api.php', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(60000),
    });
    if (res.ok) {
      const text = (await res.text()).trim();
      if (text.startsWith('http')) {
        console.log(`✅ [Mirror URL]: ${text}`);
        return text;
      }
    }
  } catch (err) {
    console.log(`[Mirror] Litterbox mirror upload skipped/failed: ${err.message}`);
  }
  return null;
}

async function uploadToTmpfiles() {
  try {
    console.log('[Mirror] Uploading to tmpfiles mirror...');
    const blob = await fs.openAsBlob(apkPath);
    const form = new FormData();
    form.append('file', blob, 'TripSplit-Release-v1.1.0.apk');

    const res = await fetch('https://tmpfiles.org/api/v1/upload', {
      method: 'POST',
      body: form,
      signal: AbortSignal.timeout(60000),
    });
    if (res.ok) {
      const json = await res.json();
      if (json.status === 'success' && json.data?.url) {
        const dlUrl = json.data.url.replace('https://tmpfiles.org/', 'https://tmpfiles.org/dl/');
        console.log(`✅ [Tmpfiles URL]: ${dlUrl}`);
        return dlUrl;
      }
    }
  } catch (err) {
    console.log(`[Mirror] tmpfiles mirror upload skipped/failed: ${err.message}`);
  }
  return null;
}

async function main() {
  // 1. Try public 1-click mirrors in parallel
  const [litterboxUrl, tmpUrl] = await Promise.all([uploadToLitterbox(), uploadToTmpfiles()]);
  const primaryMirror = litterboxUrl || tmpUrl || '';

  const caption = `🚀 <b>Wakeru / TripSplit Android Release v1.1.0</b>
━━━━━━━━━━━━━━━━━━━━━
📱 <b>Package:</b> <code>com.wakeru.tripsplit</code>
📦 <b>File:</b> <code>TripSplit-Release-v1.1.0.apk</code> (${sizeMb} MB)
🕒 <b>Built:</b> ${dateStr} at ${timeStr}
⚡ <b>Architecture:</b> <code>arm64-v8a</code> (Release Signed)
🌿 <b>Git Commit:</b> <code>05f28a0</code> (main)

✨ <b>Key Updates in this Build:</b>
• 🏨 <b>Stay Completion Fixed:</b> Resolved 'invalid input' issue when marking stays as completed. Bridges booking requests and reservations seamlessly.
• 🗺️ <b>Map Bottom Sheet Dragging Fixed:</b> Smooth vertical drag upward/downward on itinerary bottom sheet + tap handle to toggle.
• 🎫 <b>Itinerary Reservation Sync Fixed:</b> Defensive coordinate sanitization preventing schema CastError when syncing bookings to travel plans.
• 🏢 <b>Full Vendor Ecosystem:</b> Vendor dashboard, business inspection modal, booking approvals/declines, and live lead tracking.
• 🎨 <b>Appearance & Themes:</b> Curated luxury palettes (Travo, Tide, Eco) with guaranteed AAA contrast ratio and font safety.
• 📱 <b>Offline Voucher Vault:</b> Offline-first QR vouchers and reservation wallet.
${primaryMirror ? `\n📥 <b>Direct 1-Click Download:</b>\n${primaryMirror}` : ''}
${litterboxUrl && tmpUrl ? `\n🔗 <b>Backup Download Mirror:</b>\n${tmpUrl}` : ''}

<i>Ready for direct installation on Android smartphone!</i>`;

  // 2. Send status message to Telegram first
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

  // 3. Upload APK document directly to Telegram using Node native fetch (OpenSSL)
  console.log(
    `[Telegram] Uploading APK document file (${sizeMb} MB) to Telegram via Node OpenSSL...`,
  );
  try {
    const blob = await fs.openAsBlob(apkPath);
    const form = new FormData();
    form.append('chat_id', targetChat);
    form.append('document', blob, 'TripSplit-Release-v1.1.0.apk');
    form.append(
      'caption',
      `TripSplit Release v1.1.0 (${dateStr} ${timeStr}) - Stay Completion & Map Fixes`,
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
      if (primaryMirror) {
        console.log(`ℹ️ [Telegram] User can still download via mirror: ${primaryMirror}`);
      }
    }
  } catch (err) {
    console.error(`❌ [Telegram] Document upload error:`, err.message);
    if (primaryMirror) {
      console.log(`ℹ️ [Telegram] User can download via mirror: ${primaryMirror}`);
    }
  }
}

main().catch((err) => {
  console.error('Fatal error in script:', err);
  process.exit(1);
});
