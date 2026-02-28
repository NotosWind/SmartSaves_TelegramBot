const { getDb } = require('../../db/init');
const extractTags = require('../utils/extractTags');
const deriveCategory = require('../utils/deriveCategory');
const detectType = require('../utils/detectType');
const upsertUser = require('../utils/upsertUser');
const { webAppButton } = require('./text');

async function documentHandler(ctx) {
  const msg = ctx.message;
  const caption = msg.caption || '';
  const tags = extractTags(caption);
  const category = deriveCategory(tags);
  const doc = msg.document;

  // Detect actual type — .mp4 sent as file is still a video
  const type = detectType(msg); // 'video', 'image', or 'document'

  let metadata;
  if (type === 'image') {
    let cdnUrl = '';
    try { cdnUrl = (await ctx.telegram.getFileLink(doc.file_id)).href; } catch {}
    metadata = { file_id: doc.file_id, cdn_url: cdnUrl, file_size: doc.file_size || 0 };
  } else if (type === 'video') {
    metadata = {
      file_id: doc.file_id,
      file_name: doc.file_name || '',
      mime_type: doc.mime_type || '',
      file_size: doc.file_size || 0,
      duration: 0,
    };
  } else {
    metadata = {
      file_id: doc.file_id,
      file_name: doc.file_name || 'document',
      mime_type: doc.mime_type || '',
      file_size: doc.file_size || 0,
    };
  }

  upsertUser(ctx.from);
  const db = getDb();
  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(String(ctx.from.id), type, doc.file_id, caption || null, JSON.stringify(tags), category, JSON.stringify(metadata));

  const emoji = { video: '🎬', image: '🖼', document: '📄' }[type];
  const nameLabel = type === 'document' ? `\n${doc.file_name || 'Файл'}` : '';
  const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
  await ctx.reply(`${emoji} Сохранено!${nameLabel}\nКатегория: ${category}${tagsLine}`, webAppButton(ctx));
}

module.exports = documentHandler;
