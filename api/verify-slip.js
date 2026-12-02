export default async function handler(req, res) {
  const { pay_code } = req.body;
  const apiKey = process.env.EASYSLIP_API_KEY;

  const response = await fetch('https://api.easyslip.com/api/v1/verify/paycode', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ pay_code }),
  });

  const data = await response.json();
  return res.status(200).json(data);
}