const twilio = require('twilio');

/**
 * Twilio SMS adapter. Works for any phone number.
 */
async function send(phone, message) {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.TWILIO_PHONE_NUMBER;

  if (!accountSid || !authToken || !fromNumber) {
    return { success: false, provider: 'sms', error: 'Twilio credentials not configured' };
  }

  const normalized = normalizePhone(phone);
  const client = twilio(accountSid, authToken);

  try {
    await client.messages.create({
      body: message,
      from: fromNumber,
      to: normalized,
    });
    return { success: true, provider: 'sms' };
  } catch (err) {
    return { success: false, provider: 'sms', error: err.message };
  }
}

function normalizePhone(phone) {
  let p = phone.replace(/\D/g, '');
  if (p.length === 10) p = '1' + p;
  else if (p.length === 11 && p[0] === '1') {
    // ok
  } else if (!p.startsWith('+')) {
    p = '1' + p;
  }
  return p.startsWith('+') ? p : '+' + p;
}

module.exports = { send };
