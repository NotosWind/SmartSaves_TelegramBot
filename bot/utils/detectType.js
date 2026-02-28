const extractUrl = require('./extractUrl');

/**
 * Determines the content type of a Telegram message.
 * Priority: photo > video > voice/audio > document (by mime) > link > text
 */
function detectType(msg) {
  if (msg.photo) return 'image';
  if (msg.video) return 'video';
  if (msg.voice || msg.audio) return 'voice';

  if (msg.document) {
    const mime = msg.document.mime_type || '';
    if (mime.startsWith('image/')) return 'image';
    if (mime.startsWith('video/')) return 'video';
    if (mime.startsWith('audio/')) return 'voice';
    return 'document';
  }

  if (extractUrl(msg)) return 'link';
  return 'text';
}

module.exports = detectType;
