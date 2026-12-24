export default function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { recipient, message, templateName } = req.body || {};
  if (!recipient || (!message && !templateName)) {
    return res.status(400).json({ error: 'Recipient and message body are required' });
  }

  setTimeout(() => {
    res.status(200).json({
      success: true,
      messageId: `wamid.HBgL${Date.now()}==`,
      recipient,
      status: 'SENT',
      deliveredAt: new Date().toISOString()
    });
  }, 400);
}
