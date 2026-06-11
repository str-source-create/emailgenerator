# Rental News Extractor

A production-oriented Next.js app for collecting rental-related news, filtering relevant articles, generating original client-friendly summaries, and turning approved items into ready-to-send newsletter templates.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- Prisma 7 with Neon/Postgres
- Custom admin auth with bcrypt password hashes and signed httpOnly JWT cookies
- RSS-first extraction with robots.txt checks and scraping fallback
- Zod validation for server actions and public forms
- OpenAI summarization when configured, deterministic local summarizer when not

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

3. Fill in `DATABASE_URL` with a Neon Postgres connection string and set a strong `AUTH_SECRET`.

4. Create tables and seed the admin user/example sources:

```bash
npm run db:migrate
npm run db:seed
```

5. Start the app:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Admin Login

The seed script creates an admin account from:

- `ADMIN_NAME`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`

Defaults are shown in `.env.example`. Change them before production use.

Admin URL: `http://localhost:3000/admin/login`

## Core Workflow

1. Add sources in `/admin/sources`.
2. Prefer RSS feed URLs. If no RSS feed exists, leave the RSS field blank and the app will use the website scraping fallback.
3. Click `Extract` for one source or `Run all active sources`.
4. Review extracted articles in `/admin/articles`.
5. Edit, approve, regenerate, or reject summaries from an article detail page.
6. Generate a newsletter in `/admin/newsletter` from 1 to 5 approved summaries.
7. Copy the generated subject options, preview text, plain text, or HTML email from the newsletter detail page.

## Extraction Pipeline

The extraction service lives in `src/lib/extraction`.

- RSS feeds are fetched first when available.
- Website scraping is used only when `rssFeedUrl` is empty.
- `robots.txt` is checked before fetching source pages, feeds, and article URLs.
- Fetches use retry logic and request timeouts.
- Metadata extraction captures title, canonical URL, author, publish date, excerpt, and main text for processing.
- The database stores article metadata, excerpts, summaries, tags, hashes, and links. It does not republish full article bodies.
- Deduplication checks canonical URL, normalized URL, source URL, and title similarity near the publish date.
- Keyword classification rejects unrelated articles automatically.

Rental keywords are defined in `src/lib/extraction/keywords.ts`.

## Summaries

The summarizer abstraction is in `src/lib/ai/summarizer.ts`.

If `OPENAI_API_KEY` is configured, the app uses the OpenAI Responses API and expects structured JSON output. If no key is configured or the request fails, the app uses `local-rule-based-v1`, which still creates usable original summaries without blocking local development.

Each summary includes:

- client-friendly headline
- 2-4 sentence summary
- why-this-matters sentence
- email-ready message
- tags
- source attribution and original URL

## Newsletter Generation

Newsletter generation lives in `src/lib/newsletter/generator.ts`.

Selected approved summaries produce:

- subject line options
- preview text
- opening paragraph
- 3-5 news items when selected
- closing CTA
- plain text version
- HTML email version

Generated newsletters are stored in `newsletters` and `newsletter_items`.

## Subscribers

Visitors can subscribe from `/` or `/subscribe`.

The form captures:

- name
- email
- interest type
- market/location
- consent
- created date

Admin can view subscribers at `/admin/subscribers` and export active subscribers as CSV from `/api/admin/subscribers/export`.

## Scheduled Extraction

The cron endpoint is:

```text
/api/cron/extract
```

If `CRON_SECRET` is set, call it with:

```text
Authorization: Bearer <CRON_SECRET>
```

You can use Vercel Cron, Trigger.dev, Inngest, GitHub Actions, or any scheduler that can call this endpoint.

## Database

Schema: `prisma/schema.prisma`

Initial migration: `prisma/migrations/20260611220500_init/migration.sql`

Main tables:

- `users`
- `news_sources`
- `articles`
- `article_summaries`
- `newsletters`
- `newsletter_items`
- `subscribers`
- `extraction_runs`
- `email_templates`

## Useful Commands

```bash
npm run dev
npm run lint
npm run typecheck
npm run build
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

## Security Notes

- Admin routes are protected by signed httpOnly cookies.
- Mutations and protected route handlers verify admin access server-side.
- Passwords are hashed with bcrypt.
- Public signup is rate limited in-memory.
- Inputs are validated with Zod.
- API keys are read only from environment variables.
- Generated HTML is escaped before being written into email templates.

## Current TODO

TODO: Add a Resend/Postmark send action after choosing the verified sending domain and sender address. Exact next step: create an `EmailProvider` implementation that posts generated newsletter HTML and plain text to the selected provider API, then add a protected send button to newsletter detail pages.
