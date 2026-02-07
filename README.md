# Coloring Page CMS (Next.js)

Next.js app to:
- **Hosting mode**: upload images + edit title/description/hashtags/keywords, manage a thumbnail library (CRUD), and serve a **public preview page** with **Hilltopads ads**, **Download JPG**, and **Share** buttons.
- **Local generator mode (optional)**: generate new, original line-art coloring pages locally with OpenAI, then upload them to hosting storage.

## Routes

- Admin (requires login):
  - `/admin/login`
  - `/admin/library`
  - `/admin/new`
  - `/admin/edit/[id]`
  - `/admin/generate` (only if `ENABLE_LOCAL_GENERATOR=true`)
- Public:
  - `/p/[id]` (Pinterest-friendly preview + OG tags)
  - `/download/[id]?variant=a4|original` (streams JPG)

## Setup (local)

1) Install deps:

```bash
npm install
```

2) Create `.env` from `.env.example` and fill values.

3) Prisma:

```bash
npm run db:generate
npm run db:migrate
```

4) Run:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment

See `.env.example` for the full list.

Minimum required for admin + public preview:
- `DATABASE_URL`
- `ADMIN_PASSWORD`
- `ADMIN_JWT_SECRET`
- `PUBLIC_BASE_URL`
- S3-compatible storage variables (`S3_*`) for uploads + downloads

Local AI generation (never enable on hosting):
- `ENABLE_LOCAL_GENERATOR=true`
- `OPENAI_API_KEY`
- `OPENAI_TEXT_MODEL` (default `gpt-5.2`)
- `OPENAI_IMAGE_MODEL` (default `gpt-image-1`)

Ads (optional, public preview only):
- `HILLTOPADS_HEAD_SNIPPET`
- `HILLTOPADS_BODY_SNIPPET`

## Sample line art

You can open and edit: `public/sample-lineart-9x16.svg`.

