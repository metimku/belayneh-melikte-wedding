export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
  const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

  if (!BOT_TOKEN || !CHAT_ID) {
    return res.status(500).json({ error: 'Server configuration missing' });
  }

  const { name, phone, attendance, count, events, wish } = req.body || {};

  if (!name || typeof name !== 'string' || name.trim().length > 100) {
    return res.status(400).json({ error: 'Invalid name' });
  }

  const cleanText = [
    '💍 አዲስ RSVP — በላይነህ & መልዕክተ ሠርግ',
    `👤 ስም: ${name.trim()}`,
    `📞 ስልክ: ${(phone || 'አልተጠቀሰም').trim()}`,
    `✅ ሁኔታ: ${attendance || 'Attending'}`,
    `👥 ብዛት: ${count || '1'}`,
    `📅 ፕሮግራም: ${Array.isArray(events) && events.length ? events.join(', ') : 'አልተመረጠም'}`,
    `💌 ምኞት: ${(wish || 'የለም').trim()}`
  ].join('\n');

  try {
    const tgResponse = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: CHAT_ID,
        text: cleanText
      })
    });

    const tgData = await tgResponse.json();
    if (!tgData.ok) {
      return res.status(502).json({ error: 'Telegram API failed' });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to send notification' });
  }
}
