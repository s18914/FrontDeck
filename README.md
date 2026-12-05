# FrontDeck

FrontDeck helps frontend developers prepare for technical interviews with spaced repetition. It combines a public, searchable library of interview questions, each answered with links to official documentation, with personal study sessions scheduled by the SM-2 algorithm.

> Status: in active development.

## Features

- **Question library**: browse, search and filter questions by category, difficulty and tag. Every answer cites its sources (MDN, react.dev, nextjs.org, web.dev).
- **Study sessions**: review due questions as flashcards and rate recall as again, hard, good or easy. The next review date is scheduled with SM-2.
- **Dashboard**: questions due today, study streak and progress per category.
- **Bookmarks**: save questions to revisit later.

## Tech stack

- [Next.js 16](https://nextjs.org/) (App Router, Turbopack) and [React 19](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/) in strict mode
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Drizzle ORM](https://orm.drizzle.team/) with [Neon](https://neon.tech/) Postgres
- [Upstash Redis](https://upstash.com/) for sign-in rate limiting
- [Zod](https://zod.dev/) for validation
- [Vitest](https://vitest.dev/) and [Testing Library](https://testing-library.com/) for unit tests, [Playwright](https://playwright.dev/) for end-to-end tests
- ESLint, Prettier and GitHub Actions
- Deployed on [Vercel](https://vercel.com/)

## Getting started

Requirements: Node.js 20.9 or later, npm, a Postgres database (a free [Neon](https://neon.tech/) branch works well) and an [Upstash](https://upstash.com/) Redis database for sign-in rate limiting (the free plan is enough).

```bash
npm install
cp .env.example .env.local   # then fill in DATABASE_URL and the KV_REST_API_* variables
npm run db:migrate
npm run db:seed
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Questions live as Markdown files in [content/questions](content/questions). After editing them, run `npm run db:seed` again; it adds new questions and updates changed ones.

## Scripts

| Script                 | Description                                         |
| ---------------------- | --------------------------------------------------- |
| `npm run dev`          | Start the development server                        |
| `npm run build`        | Create a production build                           |
| `npm run start`        | Serve the production build                          |
| `npm run lint`         | Lint with ESLint                                    |
| `npm run typecheck`    | Generate Next.js route types and type-check the app |
| `npm test`             | Run unit tests once                                 |
| `npm run test:watch`   | Run unit tests in watch mode                        |
| `npm run format`       | Format all files with Prettier                      |
| `npm run format:check` | Check formatting without writing changes            |
| `npm run db:generate`  | Generate a migration from schema changes            |
| `npm run db:migrate`   | Apply pending migrations                            |
| `npm run db:seed`      | Load questions from `content/` into the database    |
| `npm run db:studio`    | Browse the database in Drizzle Studio               |

## Architecture decisions

Significant decisions are recorded as ADRs in [docs/decisions](docs/decisions):

1. [Runtime and toolchain versions](docs/decisions/0001-runtime-and-toolchain-versions.md)
2. [Database migrations on Vercel](docs/decisions/0002-database-migrations-on-vercel.md)
3. [Caching strategy](docs/decisions/0003-caching-strategy.md)
4. [Authentication](docs/decisions/0004-authentication.md)
5. [Study scheduling](docs/decisions/0005-study-scheduling.md)

## License

[MIT](LICENSE)
