const URL_REGEX = /https?:\/\/[^\s]+/;

/**
 * Extracts the first URL from a Telegram message.
 * Checks message.entities first (more reliable), then falls back to regex.
 */
function extractUrl(msg) {
  if (msg.entities) {
    for (const entity of msg.entities) {
      if (entity.type === 'url') {
        return msg.text.slice(entity.offset, entity.offset + entity.length);
      }
      if (entity.type === 'text_link') {
        return entity.url;
      }
    }
  }

  const text = msg.text || msg.caption || '';
  const match = text.match(URL_REGEX);
  return match ? match[0] : null;
}

module.exports = extractUrl;
