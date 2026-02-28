const { getDb } = require('../../db/init');
const extractTags = require('../utils/extractTags');
const extractUrl = require('../utils/extractUrl');
const detectType = require('../utils/detectType');
const fetchLinkMeta = require('../utils/fetchLinkMeta');
const deriveCategory = require('../utils/deriveCategory');
const upsertUser = require('../utils/upsertUser');

async function textHandler(ctx) {
  const msg = ctx.message;
  const text = msg.text || '';
  const tags = extractTags(text);
  const type = detectType(msg);
  const url = extractUrl(msg);
  const content = url || text;
  const category = deriveCategory(tags);

  let metadata = {};
  if (type === 'link' && url) {
    metadata = await fetchLinkMeta(url);
  }

  upsertUser(ctx.from);
  const db = getDb();
  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(ctx.from.id),
    type,
    content,
    text || null,
    JSON.stringify(tags),
    category,
    JSON.stringify(metadata)
  );

  const typeEmoji = { link: '🔗', text: '📝' }[type] || '📌';
  const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
  const titleLine = metadata.title ? `\nЗаголовок: ${metadata.title}` : '';
  const domainLine = metadata.domain ? `\nИсточник: ${metadata.domain}` : '';

  await ctx.reply(
    `${typeEmoji} Сохранено!\nКатегория: ${category}${tagsLine}${titleLine}${domainLine}`,
    webAppButton(ctx)
  );
}

function webAppButton(ctx) {
  const webappUrl = process.env.WEBAPP_URL;
  if (!webappUrl) return {};
  return {
    reply_markup: {
      inline_keyboard: [[
        { text: '📂 Моё избранное', web_app: { url: webappUrl } }
      ]]
    }
  };
}

module.exports = { textHandler, webAppButton };
