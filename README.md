# Family Connect

Family Connect is a mobile-first community family directory built with Next.js, Prisma, SQLite for local development, and Chakra UI. The MVP includes authentication, family registration, member management, profession directory search, admin dashboard analytics, and role-based access controls.

## Features implemented

- Super admin and area admin authentication flow
- Family registration form with head + member management
- Family directory listing and full family records
- Super-admin-only family detail viewing and editing
- Profession directory search by occupation
- Dashboard summary metrics and profession/area analytics
- Prisma schema for areas, families, people, professions, privacy preferences, and reviews
- SQLite-backed seeded demo data for a working community sample

## Role model

- Super Admin: full community access and dashboard analytics
- Area Admin: area-scoped administration and family management
- Family Head: owns and manages their own family profile

## Local setup

1. Copy `.env.example` to `.env`
2. Install packages: `npm install`
3. Run database sync: `npx prisma db push`
4. Seed sample data: `npx tsx prisma/seed.ts`
5. Start the app: `npm run dev`

Open http://localhost:3000

Demo admin login:
- Email: admin@familyconnect.local
- Password: Admin@123

## Core files

- `app/` — page routes and API endpoints
- `components/` — shared UI components
- `lib/auth.ts` — signed session helper
- `prisma/schema.prisma` — database schema
- `prisma/seed.ts` — demo data seeding

## Production notes

Use PostgreSQL in production, rotate the `SESSION_SECRET`, and add a secure auth provider for OTP or external SSO integration. The current MVP focuses on a clean working implementation using SQLite for local development and functional verification.
