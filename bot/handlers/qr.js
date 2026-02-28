const Jimp = require('jimp');
const jsQR = require('jsqr');
const QRCode = require('qrcode');
const { getDb } = require('../../db/init');
const upsertUser = require('../utils/upsertUser');
const extractTags = require('../utils/extractTags');
const deriveCategory = require('../utils/deriveCategory');
const fetchLinkMeta = require('../utils/fetchLinkMeta');

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Downloads an image from a URL and tries to decode a QR code from it.
 * Uses jimp (pure JS, no native deps). Returns decoded string or null.
 */
async function tryDecodeQR(imageUrl) {
  try {
    const response = await fetch(imageUrl);
    const buffer = Buffer.from(await response.arrayBuffer());
    const image = await Jimp.read(buffer);
    const { data, width, height } = image.bitmap;
    const code = jsQR(new Uint8ClampedArray(data), width, height);
    return code ? code.data : null;
  } catch {
    return null;
  }
}

/**
 * Saves decoded QR content to the user's storage.
 * If the content is a URL → type=link + fetch OG meta.
 * Otherwise → type=text.
 */
async function saveDecodedQR(ctx, decoded) {
  upsertUser(ctx.from);
  const db = getDb();

  const tags = extractTags(decoded);
  const category = deriveCategory(tags);

  const isUrl = /^https?:\/\//i.test(decoded);
  let type, content, metadata;

  if (isUrl) {
    type = 'link';
    content = decoded;
    metadata = await fetchLinkMeta(decoded);
  } else {
    type = 'text';
    content = decoded;
    metadata = {};
  }

  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(ctx.from.id),
    type,
    content,
    null,
    JSON.stringify(tags),
    category,
    JSON.stringify(metadata)
  );
}

/**
 * /makeqr <text> — generates a QR code PNG and sends it.
 */
async function makeqrHandler(ctx) {
  const text = ctx.message.text.replace(/^\/makeqr\s*/i, '').trim();

  if (!text) {
    return ctx.reply(
      '❗ Укажи текст или ссылку после команды.\nПример: /makeqr https://example.com'
    );
  }
  if (text.length > 3000) {
    return ctx.reply('❌ Текст слишком длинный (макс. 3000 символов).');
  }

  try {
    const qrBuffer = await QRCode.toBuffer(text, {
      errorCorrectionLevel: 'H',
      type: 'png',
      margin: 1,
      width: 300,
    });

    await ctx.replyWithPhoto(
      { source: qrBuffer },
      {
        caption: `✨ QR-код готов!\n\n<code>${escapeHtml(text)}</code>`,
        parse_mode: 'HTML',
      }
    );
  } catch (err) {
    console.error('QR generation error:', err);
    await ctx.reply('⚠️ Не удалось создать QR-код. Попробуй другой текст.');
  }
}

module.exports = { tryDecodeQR, saveDecodedQR, makeqrHandler, escapeHtml };
