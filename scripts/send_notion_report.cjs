const fs = require('fs');
const axios = require('axios');
const FormData = require('form-data');

async function uploadAndSendReport() {
  const filePath = 'D:/Split/New/TripSplitNative/docs/TRIPSPLIT_NOTION_INVESTOR_REPORT.md';
  console.log('Reading report file...');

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
    '📄 TripSplit (Wakeru) — Master Product Report & Investment Memo\n\n' +
    '✨ Complete Notion Markdown File Generated:\n' +
    '• Executive Summary & Investment Thesis\n' +
    '• 6 Core Product Pillars (Fintech, Itinerary, Marketplace, Vault Key, OCR, Design)\n' +
    '• Exhaustive A to Z Feature Catalog (Every single capability)\n' +
    '• Technical Architecture Blueprint (React Native, Neon, Mongo, WebSockets)\n' +
    '• Seed Funding Pitch ($1.5M Ask, TAM/SAM/SOM, Viral K > 1.4, 4 Revenue Streams)\n\n' +
    (downloadUrl ? '📥 Direct Download Link:\n' + downloadUrl : '');

  try {
    console.log('Sending message to Telegram...');
    await axios.post('https://api.telegram.org/bot' + botToken + '/sendMessage', {
      chat_id: chatId,
      text: caption,
    });
    console.log('Telegram text message sent successfully!');

    console.log('Sending markdown document to Telegram...');
    const docForm = new FormData();
    docForm.append('chat_id', chatId);
    docForm.append('document', fs.createReadStream(filePath));
    docForm.append('caption', 'TRIPSPLIT_NOTION_INVESTOR_REPORT.md');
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

uploadAndSendReport();
