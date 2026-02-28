const { getDb } = require('../../db/init');
const extractTags = require('../utils/extractTags');
const deriveCategory = require('../utils/deriveCategory');
const upsertUser = require('../utils/upsertUser');
const { webAppButton } = require('./text');

async function videoHandler(ctx) {
  const msg = ctx.message;
  const caption = msg.caption || '';
  const tags = extractTags(caption);
  const category = deriveCategory(tags);
  const video = msg.video;

  let thumbCdnUrl = '';
  if (video.thumbnail?.file_id) {
    try {
      const link = await ctx.telegram.getFileLink(video.thumbnail.file_id);
      thumbCdnUrl = link.href;
    } catch {}
  }

  const metadata = {
    file_id: video.file_id,
    duration: video.duration,
    width: video.width,
    height: video.height,
    file_size: video.file_size || 0,
    thumb_cdn_url: thumbCdnUrl,
  };

  const db = getDb();
  upsertUser(ctx.from);
  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(String(ctx.from.id), 'video', video.file_id, caption || null, JSON.stringify(tags), category, JSON.stringify(metadata));

  const dur = metadata.duration ? ` (${formatDuration(metadata.duration)})` : '';
  const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
  await ctx.reply(`🎬 Видео сохранено!${dur}\nКатегория: ${category}${tagsLine}`, webAppButton(ctx));
}

function formatDuration(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

module.exports = videoHandler;
