const crypto = require('crypto');

function verifyTelegramInitData(initData, botToken) {
  try {
    const params = new URLSearchParams(initData);
    const hash = params.get('hash');
    if (!hash) return null;

    params.delete('hash');

    const dataCheckString = [...params.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');

    const secretKey = crypto
      .createHmac('sha256', 'WebAppData')
      .update(botToken)
      .digest();

    const expectedHash = crypto
      .createHmac('sha256', secretKey)
      .update(dataCheckString)
      .digest('hex');

    if (expectedHash !== hash) return null;

    const userParam = params.get('user');
    if (!userParam) return null;

    return JSON.parse(userParam);
  } catch {
    return null;
  }
}

function telegramAuth(req, res, next) {
  const initData = req.headers['x-telegram-init-data'];

  // Allow bot internal calls with a shared secret
  const internalSecret = req.headers['x-internal-secret'];
  if (internalSecret && internalSecret === process.env.INTERNAL_SECRET) {
    req.userId = req.headers['x-user-id'];
    return next();
  }

  if (!initData) {
    return res.status(401).json({ error: 'Missing Telegram init data' });
  }

  const user = verifyTelegramInitData(initData, process.env.BOT_TOKEN);
  if (!user) {
    return res.status(401).json({ error: 'Invalid Telegram init data' });
  }

  req.userId = String(user.id);
  req.telegramUser = user;
  next();
}

module.exports = telegramAuth;
