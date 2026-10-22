const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

async function uploadAndSendHtml() {
  const filePath = 'D:/Split/New/TripSplitNative/docs/index.html';
  console.log('Reading HTML file...');

  if (!fs.existsSync(filePath)) {
    console.error('File not found:', filePath);
    return;
  }

  console.log('Uploading to tmpfiles.org...');
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath));

  let downloadUrl = '';
  try {
    const res = await axios.post('https://tmpfiles.org/api/v1/upload', form, {
      headers: form.getHeaders(),
      maxContentLength: 50 * 1024 * 1024,
      maxBodyLength: 50 * 1024 * 1024,
      timeout: 30000,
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
    '🌐 TripSplit (Wakeru) — GitHub Pages Tailwind HTML Landing Page\n\n' +
    '✨ Production Ready Standalone Web Experience:\n' +
    '• Tailored for GitHub Pages deployment (docs/index.html)\n' +
    '• Styled with Tailwind CSS, Lucide Icons, and Glassmorphic Physics\n' +
    '• Interactive Live Split Calculator widget\n' +
    '• Interactive Digital Room Key Vault Pass Decryption Simulator\n' +
    '• Live Searchable A-Z Feature Directory (80+ capabilities)\n' +
    '• Investor Pitch, 5-Year Financial Projections & Due Diligence FAQ\n' +
    '• Direct Release APK v1.0.9 download button\n\n' +
    (downloadUrl ? '📥 Direct Download Link:\n' + downloadUrl : '');

  try {
    console.log('Sending message to Telegram...');
    await axios.post('https://api.telegram.org/bot' + botToken + '/sendMessage', {
      chat_id: chatId,
      text: caption,
    });
    console.log('Telegram text message sent successfully!');

    console.log('Sending HTML document to Telegram...');
    const docForm = new FormData();
    docForm.append('chat_id', chatId);
    docForm.append('document', fs.createReadStream(filePath));
    docForm.append('caption', 'index.html (GitHub Pages Ready)');
    await axios.post('https://api.telegram.org/bot' + botToken + '/sendDocument', docForm, {
      headers: docForm.getHeaders(),
      maxContentLength: 50 * 1024 * 1024,
      maxBodyLength: 50 * 1024 * 1024,
      timeout: 60000,
    });
    console.log('Telegram document sent successfully!');
  } catch (tgErr) {
    console.log('Telegram error:', tgErr.message, tgErr.response?.data);
  }
}

uploadAndSendHtml();
