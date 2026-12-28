# System Design Arena

A focused platform for practicing system design interview problems with a visual architecture canvas.

## MVP principles

- No AI evaluation in the MVP
- PostgreSQL for relational data and JSONB canvas snapshots
- Hosted on Vercel with a Neon PostgreSQL database
- Incremental delivery through small Git commits

## Local setup

Requirements:

- Node.js 22.18 or newer
- npm
- PostgreSQL

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

3. Set `DATABASE_URL` and `BETTER_AUTH_SECRET` in `.env`. To turn on Google
   sign-in, follow [docs/sign-in.md](docs/sign-in.md).

4. Generate the Prisma client:

   ```bash
   npm run db:generate
   ```

5. Apply migrations and seed the problem library:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

Open `http://localhost:3000`.

## Database commands

- `npm run db:generate` generates the Prisma client
- `npm run db:migrate` creates and applies a development migration
- `npm run db:deploy` applies migrations in a deployed environment
- `npm run db:seed` adds the starter problem library
- `npm run build` generates the Prisma client and builds the application

The database health endpoint is available at `/api/health`.

To put the app online, follow [docs/deploy.md](docs/deploy.md).

## Quality checks

```bash
npm run lint
npm run typecheck
npm test
npm run build
```
