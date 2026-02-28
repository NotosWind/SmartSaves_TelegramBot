require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Telegraf } = require('telegraf');
const { textHandler } = require('./handlers/text');
const photoHandler = require('./handlers/photo');
const documentHandler = require('./handlers/document');
const videoHandler = require('./handlers/video');
const voiceHandler = require('./handlers/voice');
const { makeqrHandler } = require('./handlers/qr');

const bot = new Telegraf(process.env.BOT_TOKEN);

bot.start(async (ctx) => {
  await ctx.reply(
    `Привет, ${ctx.from.first_name}! 👋\n\n` +
    `Я сохраню любой контент в твоё хранилище:\n` +
    `🔗 Ссылки\n📄 Документы\n🖼 Фото\n🎬 Видео\n🎤 Голосовые\n\n` +
    `QR-коды:\n` +
    `🔍 Отправь фото с QR — я расшифрую\n` +
    `✨ /makeqr <текст> — сгенерирую QR\n\n` +
    `Добавь #хэштег к сообщению для категоризации.\n\n` +
    `Просто отправь мне что-нибудь!`
  );
});

bot.command('makeqr', makeqrHandler);

bot.on('text', textHandler);
bot.on('photo', photoHandler);
bot.on('document', documentHandler);
bot.on('video', videoHandler);
bot.on('voice', voiceHandler);
bot.on('audio', voiceHandler);

bot.launch().then(() => {
  console.log('Bot started');
}).catch(err => {
  console.error('Bot failed to start:', err);
  process.exit(1);
});

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
