# SmartSaves

Send anything to a Telegram bot — a link, a photo, a document, a voice note — and it lands in a searchable personal archive you browse from a Telegram Mini App.

Telegram's own "Saved Messages" is a flat, unsearchable pile. This gives the same "just forward it to me" ergonomics, but the result is typed, tagged, and full-text searchable.

---

## What it does

Forward or send content to the bot and it:

- **detects the type** — link, document, image, video, voice, or plain text;
- **extracts hashtags** from the caption and derives a display category;
- **fetches link metadata** (title, description) for URLs;
- **stores it** in SQLite with a full-text index.

Then open the Mini App to browse the archive as a card grid, filter by type, tag, or category, and search across everything.

QR codes work both directions: send a photo containing one and the bot decodes it, or `/makeqr <text>` to generate one.

---

## Architecture

Three processes over one SQLite database:

```
   Telegram ──► bot/      (Telegraf)      ─┐
                                           ├──►  SQLite + FTS5
   Mini App ──► server/   (Express API)   ─┘
       ▲
       └────── frontend/  (React, runs inside Telegram)
```

**`bot/`** — Telegraf handlers, one per content type. Each normalises its input into the same `items` row shape, so adding a type means adding a handler, not touching the schema.

**`server/`** — Express REST API over the same database, with Telegram-authenticated routes for items, tags and stats, plus an unauthenticated file proxy.

**`frontend/`** — React + Vite Mini App using `@twa-dev/sdk`, rendering a distinct card component per content type.

---

## Implementation notes

**Telegram Mini App authentication is verified, not trusted.** `server/middleware/telegramAuth.js` implements Telegram's documented `initData` check: sort the params, build the data-check string, derive the secret as `HMAC-SHA256(bot_token, "WebAppData")`, and compare hashes. A client that simply claims a user id gets a 401 — the user id is read out of the signed payload, never off a header.

**Every query is scoped to the caller.** `telegram_user_id = ?` is a mandatory predicate on all item reads, including the search path. Users cannot enumerate each other's archives by manipulating query parameters.

**Full-text search rides on FTS5 triggers.** `items_fts` is an external-content virtual table kept in sync by `AFTER INSERT` / `AFTER DELETE` / `AFTER UPDATE` triggers, so the index can never drift from the table. Queries use prefix matching and order by FTS rank rather than by date.

**Tags are JSON, filtered in SQL.** Tag filtering uses `EXISTS (SELECT 1 FROM json_each(tags) WHERE value = ?)` — no separate join table, no loading rows into JS to filter them.

**The file proxy is deliberately unauthenticated.** Telegram `file_id` values are opaque and unguessable, so the route trades an auth check for the ability to use plain `<img src>` in the Mini App.

---

## Running it

```bash
npm run install:all
cp .env.example .env      # fill in BOT_TOKEN and INTERNAL_SECRET
node db/init.js           # create the schema
npm run dev               # bot + API + frontend together
```

`npm run dev` uses `concurrently` to start all three; each can also be run alone via `dev:bot`, `dev:server`, `dev:frontend`.

Environment:

```
BOT_TOKEN=            # from @BotFather
INTERNAL_SECRET=      # shared secret the bot uses to call the API
PORT=3001             # optional, API port
```

---

## Layout

```
bot/
  index.js              Telegraf wiring and command registration
  handlers/             one module per content type
  utils/                type detection, tag extraction, link metadata, category
db/
  schema.sql            tables, indexes, FTS5 virtual table and sync triggers
  init.js               schema bootstrap
server/
  index.js              Express app and route mounting
  middleware/           Telegram initData verification
  routes/               items, tags, stats, file proxy
frontend/
  src/components/items/ a card component per content type
  src/hooks/            data fetching for items and tags
```

---

## Limitations

- Built as a prototype in a two-day sprint; there are no automated tests.
- `INTERNAL_SECRET` is a full-impersonation key by design — a caller presenting it may name any `x-user-id`. Acceptable when the bot and API share a host, not something to expose across a network boundary.
- SQLite in WAL mode with two writers on one machine. Fine as-is; it does not survive being split across hosts.
- No delete or edit from the Mini App — the archive is append-only.
- Link metadata fetching is best-effort and blocking; a slow target site slows the save.
- Bot replies are in Russian.

---

## Attribution

QR code functionality — `bot/handlers/qr.js` and `frontend/src/components/QRModal.jsx` — was contributed by a colleague. Everything else in this repository is my own work.

---

MIT licensed.
