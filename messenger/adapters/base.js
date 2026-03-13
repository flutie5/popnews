/**
 * Base adapter interface for message delivery.
 * Each adapter must implement send(phone, message) => Promise<{ success, provider }>
 */

/**
 * @param {string} phone - E.164 format (e.g. +15551234567)
 * @param {string} message - Plain text message body
 * @returns {Promise<{ success: boolean, provider: string }>}
 */
async function send(phone, message) {
  throw new Error('Adapter must implement send(phone, message)');
}

module.exports = { send };
