const { getDb } = require('../../db/init');
const extractTags = require('../utils/extractTags');
const deriveCategory = require('../utils/deriveCategory');
const upsertUser = require('../utils/upsertUser');
const { webAppButton } = require('./text');

async function voiceHandler(ctx) {
  const msg = ctx.message;
  const caption = msg.caption || '';
  const tags = extractTags(caption);
  const category = deriveCategory(tags);

  const media = msg.voice || msg.audio;

  const metadata = {
    file_id: media.file_id,
    duration: media.duration || 0,
    mime_type: media.mime_type || '',
    file_size: media.file_size || 0,
    // For audio: include title/performer if available
    title: msg.audio?.title || '',
    performer: msg.audio?.performer || '',
  };

  const db = getDb();
  upsertUser(ctx.from);
  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(String(ctx.from.id), 'voice', media.file_id, caption || null, JSON.stringify(tags), category, JSON.stringify(metadata));

  const dur = metadata.duration ? ` (${formatDuration(metadata.duration)})` : '';
  const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
  const label = msg.voice ? '🎤 Голосовое' : '🎵 Аудио';
  await ctx.reply(`${label} сохранено!${dur}\nКатегория: ${category}${tagsLine}`, webAppButton(ctx));
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

module.exports = voiceHandler;
