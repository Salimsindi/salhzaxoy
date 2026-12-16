const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '9147714141:AAE6ELkrzWGE3yk1iqkCbKRa5zFva8I5WVc';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, description: 'Method not allowed' });
  }

  try {
    const { action, ...payload } = req.body || {};

    if (action !== 'sendMessage' && action !== 'sendPhoto') {
      return res.status(400).json({ ok: false, description: 'Invalid action' });
    }

    let tgRes;
    if (action === 'sendMessage') {
      tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
    } else {
      const { photo, ...rest } = payload;
      const base64 = String(photo || '').split(',').pop();
      const buf = Buffer.from(base64, 'base64');
      const form = new FormData();
      for (const [key, value] of Object.entries(rest)) {
        form.append(key, String(value));
      }
      form.append('photo', new Blob([buf], { type: 'image/jpeg' }), 'user_photo.jpg');
      tgRes = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, {
        method: 'POST',
        body: form
      });
    }

    const data = await tgRes.json();
    return res.status(tgRes.status).json(data);
  } catch (error) {
    return res.status(500).json({ ok: false, description: error.message });
  }
}
