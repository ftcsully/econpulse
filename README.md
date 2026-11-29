# EconPulse

EconPulse is a Vercel-ready economics news reader for students. It combines open-license stories from The Conversation and VoxEU with a short, article-specific multiple-choice question.

## What is included

- Next.js App Router, TypeScript and Tailwind CSS
- PostgreSQL + Prisma (`DATABASE_URL` only; no local SQLite)
- RSS/Atom ingestion from The Conversation Business & Economy and VoxEU
- Daily Vercel Cron sync plus a manual “Refresh news” action
- Search and source filtering
- Sanitised article reader with Creative Commons attribution above and below each article
- OpenAI structured-output MCQ generation with a safe fallback when no API key is present
- Three realistic seeded articles with tailored quizzes

## Local setup

1. Install Node.js 20 or newer and create a PostgreSQL database with SSL enabled. A free Neon or Supabase project works well.

2. Copy the example environment file:

   ```bash
   cp .env.example .env
   ```

   On Windows, copy `.env.example` to `.env` in File Explorer or PowerShell. Set `DATABASE_URL`. `OPENAI_API_KEY` is optional for local development; without it, imported stories receive a fallback quiz. Set a long random `CRON_SECRET` before using the cron endpoint.

3. Install dependencies and create the database tables:

   ```bash
   npm install
   npx prisma generate
   npx prisma migrate dev --name init
   npm run db:seed
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

## News sync

`POST /api/sync-news` is used by the browser’s Refresh news button. `GET /api/sync-news` is reserved for the Vercel Cron job and requires `Authorization: Bearer $CRON_SECRET`. The route fetches both feeds, skips URLs already in the database, and creates a quiz for each new article.

The parser stores the title, author, publication date, source, original URL, excerpt and full feed content. Feed HTML is sanitised again at render time so article pages only allow a small set of readable formatting tags.

## Free Vercel deployment

1. Push this project to a GitHub repository.
2. Create a free account at [Neon](https://neon.tech) or [Supabase](https://supabase.com), create a Postgres database, and copy its pooled or direct SSL connection string.
3. In [Vercel](https://vercel.com), choose **Add New → Project**, import the GitHub repository, and keep the detected Next.js settings.
4. Open the project’s **Settings → Environment Variables** and add:
   - `DATABASE_URL`: the Neon/Supabase Postgres connection string
   - `OPENAI_API_KEY`: an OpenAI API key (optional; without it, fallback quizzes are used)
   - `CRON_SECRET`: a long random secret used to protect the scheduled sync
5. Before the first production build, run the migration against your hosted database from your local machine:

   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```

   Use the same `DATABASE_URL` from Vercel for this command.

6. Deploy. `vercel.json` schedules `/api/sync-news` daily at 06:00 UTC. Vercel sends the configured cron secret as a bearer token; the route rejects unauthorised scheduled requests.

## Project map

```text
src/app/page.tsx                 News feed, filters and search
src/app/article/[slug]/page.tsx  Reader, attribution and quiz
src/app/api/sync-news/route.ts   Cron/manual ingestion endpoint
src/components/                   Header, cards, controls and quiz UI
src/lib/news.ts                   Feed parsing and OpenAI quiz generation
prisma/schema.prisma              PostgreSQL data model
prisma/seed.ts                    Three sample articles and quizzes
vercel.json                       Daily cron configuration
```

## Notes

The included sample article URLs are intentionally placeholder originals for local/demo data. Replace or remove them before a public launch if you need every seeded story to point to a live source. For production republishing, confirm the specific article’s licence and follow its attribution terms; EconPulse displays the requested attribution on both sides of the reader.
