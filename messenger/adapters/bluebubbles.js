const crypto = require('crypto');
const https = require('https');
const http = require('http');

/**
 * BlueBubbles iMessage adapter. Requires self-hosted BlueBubbles server on macOS.
 */
async function send(phone, message) {
  const url = process.env.BLUEBUBBLES_URL;
  const password = process.env.BLUEBUBBLES_PASSWORD;

  if (!url || !password) {
    return { success: false, provider: 'imessage', error: 'BlueBubbles not configured' };
  }

  const normalized = normalizePhone(phone);
  const chatGuid = `any;-;${normalized}`;
  const tempGuid = `temp-${crypto.randomUUID()}`;

  const body = JSON.stringify({
    chatGuid,
    tempGuid,
    message,
  });

  const urlObj = new URL(url);
  const isHttps = urlObj.protocol === 'https:';
  const lib = isHttps ? https : http;
  const path = `${urlObj.pathname}/api/v1/message/text?password=${encodeURIComponent(password)}`;

  return new Promise((resolve) => {
    const req = lib.request(
      {
        hostname: urlObj.hostname,
        port: urlObj.port || (isHttps ? 443 : 80),
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          const ok = res.statusCode >= 200 && res.statusCode < 300;
          let parsed = {};
          try {
            parsed = JSON.parse(data);
          } catch (_) {}
          resolve({
            success: ok && (parsed.status === 200 || parsed.status === undefined),
            provider: 'imessage',
            error: parsed.error?.error || (ok ? null : data),
          });
        });
      }
    );
    req.on('error', (err) => resolve({ success: false, provider: 'imessage', error: err.message }));
    req.write(body);
    req.end();
  });
}

function normalizePhone(phone) {
  let p = phone.replace(/\D/g, '');
  if (p.length === 10) p = '1' + p;
  else if (p.length === 11 && p[0] === '1') {
    // ok
  }
  return p.startsWith('+') ? p : '+' + p;
}

module.exports = { send };
