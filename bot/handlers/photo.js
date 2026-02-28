const { getDb } = require('../../db/init');
const extractTags = require('../utils/extractTags');
const deriveCategory = require('../utils/deriveCategory');
const upsertUser = require('../utils/upsertUser');
const { webAppButton } = require('./text');
const { tryDecodeQR, saveDecodedQR, escapeHtml } = require('./qr');

async function photoHandler(ctx) {
  const msg = ctx.message;
  const photo = msg.photo[msg.photo.length - 1];
  const caption = msg.caption || '';

  upsertUser(ctx.from);
  const db = getDb();

  // ─── ALBUM HANDLING ────────────────────────────────────────────────────────
  // Telegraf processes all photos from one media_group concurrently, so all
  // handlers reach the DB check at the same time if we await getFileLink first.
  // Fix: do the album check + DB write SYNCHRONOUSLY (no await before this),
  // then fill in cdn_url asynchronously afterwards.
  if (msg.media_group_id) {
    const tags = extractTags(caption);
    const category = deriveCategory(tags);
    const cutoff = new Date(Date.now() - 30000).toISOString();

    console.log(`[album] photo ${photo.file_id} group=${msg.media_group_id} user=${ctx.from.id}`);

    const existing = db.prepare(`
      SELECT * FROM items
      WHERE telegram_user_id = ?
        AND json_extract(metadata, '$.media_group_id') = ?
        AND created_at > ?
      LIMIT 1
    `).get(String(ctx.from.id), msg.media_group_id, cutoff);

    console.log(`[album] existing=${existing ? existing.id : 'none'}`);

    if (existing) {
      // Append placeholder — cdn_url filled in async below
      const meta = JSON.parse(existing.metadata);
      meta.images.push({ file_id: photo.file_id, cdn_url: '', width: photo.width, height: photo.height });
      db.prepare('UPDATE items SET metadata = ? WHERE id = ?').run(JSON.stringify(meta), existing.id);

      // Async: update cdn_url once Telegram responds
      const itemId = existing.id;
      ctx.telegram.getFileLink(photo.file_id).then(link => {
        const row = db.prepare('SELECT metadata FROM items WHERE id = ?').get(itemId);
        if (!row) return;
        const m = JSON.parse(row.metadata);
        const img = m.images.find(i => i.file_id === photo.file_id);
        if (img) img.cdn_url = link.href;
        db.prepare('UPDATE items SET metadata = ? WHERE id = ?').run(JSON.stringify(m), itemId);
      }).catch(() => {});

      return; // silently appended
    }

    // First photo of this album — insert placeholder record synchronously
    const placeholderMeta = {
      file_id: photo.file_id,
      cdn_url: '',
      file_size: photo.file_size,
      media_group_id: msg.media_group_id,
      images: [{ file_id: photo.file_id, cdn_url: '', width: photo.width, height: photo.height }],
    };

    db.prepare(`
      INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      String(ctx.from.id), 'image', photo.file_id,
      caption || null, JSON.stringify(tags), category, JSON.stringify(placeholderMeta)
    );

    const insertedId = db.prepare('SELECT last_insert_rowid() as id').get().id;

    // Async: fill in cdn_url
    ctx.telegram.getFileLink(photo.file_id).then(link => {
      const row = db.prepare('SELECT metadata FROM items WHERE id = ?').get(insertedId);
      if (!row) return;
      const m = JSON.parse(row.metadata);
      m.cdn_url = link.href;
      if (m.images[0]) m.images[0].cdn_url = link.href;
      db.prepare('UPDATE items SET metadata = ? WHERE id = ?').run(JSON.stringify(m), insertedId);
    }).catch(() => {});

    const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
    await ctx.reply(`🖼 Фото сохранено!\nКатегория: ${category}${tagsLine}`, webAppButton(ctx));
    return;
  }

  // ─── SINGLE PHOTO ──────────────────────────────────────────────────────────
  let cdnUrl = '';
  try { cdnUrl = (await ctx.telegram.getFileLink(photo.file_id)).href; } catch {}

  // QR decode: if found, save decoded content instead of the image
  if (cdnUrl) {
    const decoded = await tryDecodeQR(cdnUrl);
    if (decoded) {
      await saveDecodedQR(ctx, decoded);
      await ctx.replyWithHTML(
        `🔍 QR-код распознан и сохранён!\n\n<code>${escapeHtml(decoded)}</code>`,
        webAppButton(ctx)
      );
      return;
    }
  }

  // Save as regular image
  const tags = extractTags(caption);
  const category = deriveCategory(tags);
  const newImage = { file_id: photo.file_id, cdn_url: cdnUrl, width: photo.width, height: photo.height };

  const metadata = {
    file_id: photo.file_id,
    cdn_url: cdnUrl,
    file_size: photo.file_size,
    media_group_id: null,
    images: [newImage],
  };

  db.prepare(`
    INSERT INTO items (telegram_user_id, type, content, caption, tags, category, metadata)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(String(ctx.from.id), 'image', photo.file_id, caption || null, JSON.stringify(tags), category, JSON.stringify(metadata));

  const tagsLine = tags.length > 0 ? `\nТеги: ${tags.map(t => '#' + t).join(' ')}` : '';
  await ctx.reply(`🖼 Фото сохранено!\nКатегория: ${category}${tagsLine}`, webAppButton(ctx));
}

module.exports = photoHandler;
