const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

async function uploadAndNotify() {
  const zipPath = 'D:/Split/New/TripSplitNative/TripSplit-Release-v1.0.9.zip';
  console.log('Reading zip file...');
  const fileStream = fs.createReadStream(zipPath);

  console.log('Uploading to tmpfiles.org...');
  const form = new FormData();
  form.append('file', fileStream);

  let downloadUrl = '';
  try {
    const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
      headers: form.getHeaders(),
      maxContentLength: 100 * 1024 * 1024,
      maxBodyLength: 100 * 1024 * 1024,
      timeout: 60000,
    });
    console.log('Tmpfiles upload response:', res.data);
    if (res.data?.data?.url) {
      downloadUrl = res.data.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
      console.log('Direct Download URL:', downloadUrl);
    }
  } catch (err) {
    console.log('Tmpfiles error:', err.message);
  }

  const botToken = '8916221005:AAHD_hZiXtRe3Oo99BnXLkkOGSQPYV7e2y4';
  const chatId = '895863447';
  const caption =
    '✨ TripSplit Native v1.0.9 Release APK\n\n' +
    '🏆 Complete Appearance & Global Theme Re-architecture:\n' +
    '✅ Root Cause Annihilated: Synchronized design-system & mobile presets, eliminating undefined fallbacks that caused black-on-black text.\n' +
    '✅ Mathematical Luminance Guard: Enforced WCAG AAA contrast ratio calculation in ThemeProvider and Zustand store. Text can NEVER turn black on dark surfaces or white on light surfaces.\n' +
    '✅ Toxic Cache Purged: Automatic on-device self-healing cleanses clashing stored font colors from MMKV instantly on app launch.\n' +
    '✅ Global-Standard UI Redesign (Apple HIG / Linear Level):\n' +
    '  • Clean Mode Switcher: ☀️ Light | 🌙 Dark | 🌓 System Default\n' +
    '  • 14 Curated Palettes categorized cleanly into Dark & Light collections\n' +
    '  • Visual 3-Dot Micro Swatches (Accent + Surface + Background) on every palette card\n' +
    '  • Removed all debug contrast badges (Aa 21:1 OLED, etc.) for a sleek, clutter-free look\n' +
    '  • One-Tap "Reset Defaults" action in the header\n' +
    '  • Card Surface Materials: Frosted Glass, Solid Card & Soft Minimal with live blur slider\n' +
    '  • Typography Studio with live previews across 5 typefaces (SF/Roboto, Inter, JetBrains Mono, Outfit, Playfair)\n\n' +
    (downloadUrl ? '📥 Direct Download Link:\n' + downloadUrl : '');

  try {
    console.log('Sending message to Telegram...');
    await axios.post('https://api.telegram.org/bot' + botToken + '/sendMessage', {
      chat_id: chatId,
      text: caption,
    });
    console.log('Telegram text message sent successfully!');

    console.log('Sending document file to Telegram...');
    const docForm = new FormData();
    docForm.append('chat_id', chatId);
    docForm.append('document', fs.createReadStream(zipPath));
    docForm.append('caption', 'TripSplit-Release-v1.0.9.zip');
    await axios.post('https://api.telegram.org/bot' + botToken + '/sendDocument', docForm, {
      headers: docForm.getHeaders(),
      maxContentLength: 100 * 1024 * 1024,
      maxBodyLength: 100 * 1024 * 1024,
      timeout: 180000,
    });
    console.log('Telegram document sent successfully!');
  } catch (tgErr) {
    console.log('Telegram error:', tgErr.message, tgErr.response?.data);
  }
}

uploadAndNotify();
