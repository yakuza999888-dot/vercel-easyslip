// api/verify-slip.js - แบบ CommonJS ใช้ได้ทุกโปรเจกต์
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'ใช้ POST เท่านั้น' });
  }

  const API_KEY = process.env.EASYSLIP_API_KEY;
  if (!API_KEY) {
    return res.status(500).json({ success: false, message: 'ยังไม่ได้ตั้งค่า EASYSLIP_API_KEY' });
  }

  try {
    const { imageBase64, expectedAmount, expectedAccount } = req.body || {};
    if (!imageBase64) return res.status(400).json({ success: false, message: 'ไม่พบรูปสลิป' });

    const base64Data = imageBase64.replace(/^data:image\/\w+;base64,[STRIPPED], '');
    const buffer = Buffer.from(base64Data, 'base64');
    const blob = new Blob([buffer], { type: 'image/jpeg' });
    const form = new FormData();
    form.append('file', blob, 'slip.jpg');

    const easyRes = await fetch('https://developer.easyslip.com/api/v1/verify', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${API_KEY}` },
      body: form,
    });

    const easyData = await easyRes.json();
    if (!easyRes.ok || easyData.status !== 200) {
      return res.status(200).json({ success: false, message: 'สลิปไม่ผ่าน', detail: easyData?.message });
    }

    const data = easyData.data;
    if (Number(data.amount) !== Number(expectedAmount)) {
      return res.status(200).json({ success: false, message: `ยอดไม่ตรง โอนมา ${data.amount} แต่แจ้ง ${expectedAmount}`, data });
    }

    return res.status(200).json({ success: true, message: 'สลิปถูกต้อง', data });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Server Error: ' + err.message });
  }
};