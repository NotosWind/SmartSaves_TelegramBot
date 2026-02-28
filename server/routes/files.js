const express = require('express');
const router = express.Router();

// GET /api/files/:file_id
// Proxies Telegram file download — no auth needed, file_id is an opaque token
router.get('/:file_id', async (req, res) => {
  const { file_id } = req.params;
  const botToken = process.env.BOT_TOKEN;

  try {
    const infoRes = await fetch(
      `https://api.telegram.org/bot${botToken}/getFile?file_id=${encodeURIComponent(file_id)}`
    );
    const info = await infoRes.json();

    if (!info.ok) return res.status(404).json({ error: 'File not found' });

    const fileUrl = `https://api.telegram.org/file/bot${botToken}/${info.result.file_path}`;
    res.redirect(302, fileUrl);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
