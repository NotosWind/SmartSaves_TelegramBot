require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');
const telegramAuth = require('./middleware/telegramAuth');
const itemsRouter = require('./routes/items');
const tagsRouter = require('./routes/tags');
const statsRouter = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// File proxy — no auth (file_id is opaque, not guessable)
app.use('/api/files', require('./routes/files'));

// All other API routes require Telegram auth
app.use('/api', telegramAuth);
app.use('/api/items', itemsRouter);
app.use('/api/tags', tagsRouter);
app.use('/api/stats', statsRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
