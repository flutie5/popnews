const provider = process.env.MESSENGER_PROVIDER || 'twilio';
const twilioAdapter = require('../adapters/twilio');
const bluebubblesAdapter = require('../adapters/bluebubbles');

const adapter = provider === 'imessage' ? bluebubblesAdapter : twilioAdapter;

async function sendHandler(req, res) {
  const { phone, message } = req.body || {};

  if (!phone || !message) {
    return res.status(400).json({
      success: false,
      provider: provider,
      error: 'phone and message are required',
    });
  }

  const result = await adapter.send(phone, message);
  const status = result.success ? 200 : 500;
  res.status(status).json(result);
}

module.exports = { sendHandler };
