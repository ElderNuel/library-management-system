# Library Management System - Data Layer

This repository contains the backend database schema and seeding
configurations for a library book catalog, built with NestJS, Prisma
ORM, and PostgreSQL.

## Prerequisites

- **Node.js** (v18 or later) and **npm**
- **PostgreSQL** (local instance running on port `5432`, or a hosted PostgreSQL database)

## Setup Instructions

1. Navigate to the `api` directory and install dependencies:

   ```bash
   cd api
   npx @nestjs/cli new . --package-manager npm --skip-git
   npm install
   npm install @prisma/client
   npm install -D prisma ts-node typescript @types/node
   npm install @prisma/client@^6.6.0
   npm install -D prisma@^6.6.0
   ```

2. Copy `.env.example` to `.env` and configure your PostgreSQL connection string:

   ```bash
   cp .env.example .env
   ```

## Schema Decisions

- **Referencing vs. Embedding (`Book` and `Genre`):** `Book` references `Genre` via a `genreId` foreign key rather than embedding the genre name directly inside each book record. Because many books belong to a single genre and genres are managed independently, normalization eliminates redundant string duplication and ensures that renaming or updating a genre only requires modifying one row in the `Genre` table rather than updating every associated book.
- **Type-Safe Role Enforcement (`User` and `Role`):** `User` stores its `role` field using a Prisma `Role` enum (`PATRON`, `LIBRARIAN`) defaulting to `PATRON`. Defining this as an enum enforces strict domain constraints at both the PostgreSQL database level and the TypeScript compiler level, rejecting any unauthorized or invalid role strings.
- **Relational Modeling in Prisma vs. Document Databases:** Modeling this catalog in Prisma requires upfront schema definitions, explicit foreign keys (`genreId`, `bookId`, `userId`), and versioned SQL migrations (`prisma migrate`), which guarantees referential integrity and prevents orphan records. In contrast, a document database (such as MongoDB) allows schemaless writes and forces an architectural trade-off between embedding nested arrays (like reviews inside a book document, risking unbounded document growth) and managing manual application-level references without native foreign-key constraints.

## Terminal Commands

Execute these commands from inside your `api/` directory (where your
`package.json` and `prisma/` folder reside).

### 1. Run the database migration

```bash
npx prisma migrate dev --name init
```

### 2. Generate the Prisma Client

```bash
npx prisma generate
```

### 3. Run the seed script

_(Ensure you have `ts-node` installed, or configure Prisma seeding in
your `package.json`.)_

```bash
npx ts-node prisma/seed.ts
```

```bash
npx prisma studio
```
