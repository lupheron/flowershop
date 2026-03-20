# FloraOS — Flower Shop Management System

Full-stack flower shop management system built with Next.js 14+, Neon PostgreSQL, Drizzle ORM, and NextAuth.js.

## Stack

- **Framework:** Next.js 16 (App Router)
- **Database:** Neon PostgreSQL via `@neondatabase/serverless`
- **ORM:** Drizzle ORM
- **Auth:** NextAuth.js v5 (credentials provider, JWT sessions)
- **Styling:** Tailwind CSS, shadcn/ui-style components
- **Deploy:** Vercel

## Setup

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment**
   - Copy `.env.example` to `.env.local`
   - Set `DATABASE_URL` (Neon pooled connection string)
   - Set `DATABASE_URL_UNPOOLED` (Neon direct connection for migrations)
   - Set `NEXTAUTH_SECRET` (e.g. `openssl rand -base64 32`)
   - Set `NEXTAUTH_URL` (e.g. `http://localhost:3000` for dev)

3. **Push database schema**
   ```bash
   npm run db:push
   ```
   If you have existing data and the schema changed (e.g. waste/deliveries), you may need to run `db:push` interactively to resolve conflicts, or reset the database.

4. **Seed the database**
   ```bash
   npm run seed
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

## Seed Users

| Username | Password | Role   |
|----------|----------|--------|
| admin    | admin123 | Admin  |
| sarah    | 1234     | Seller |
| tom      | 1234     | Florist |

## Scripts

- `npm run dev` — Start dev server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run db:push` — Push schema to database
- `npm run db:studio` — Open Drizzle Studio
- `npm run seed` — Seed database with demo data

## Project Structure

```
src/
├── app/
│   ├── api/          # API routes
│   ├── (protected)/   # Protected pages (dashboard, inventory, etc.)
│   ├── login/
│   └── layout.tsx
├── components/        # Shared UI components
├── db/                # Drizzle schema and connection
├── lib/               # Auth, utils
└── types/             # TypeScript types
```
