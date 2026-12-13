# Technology Stack Analysis

## Repository evidence

The repository was empty when inspected. It contained no source files, package manifests, test configuration, database configuration, documentation, or writable Git history.

## Selected stack

| Concern | Choice | Reason |
|---|---|---|
| Backend language | TypeScript | Matches the user's strongest backend-adjacent language and adds type safety. |
| Backend framework | Express | Familiar REST API framework with a small learning surface. |
| Frontend | React with Vite | Meets the single-page requirement without adding server-rendering complexity. |
| Styling | Tailwind CSS | Matches existing frontend experience and supports responsive UI quickly. |
| Database | PostgreSQL | Persistent relational storage with strong transaction and concurrency support. |
| Data access | Prisma | Provides typed queries, migrations, and transaction APIs while exposing relational concepts clearly. |
| Backend tests | Vitest and Supertest | Fast TypeScript tests plus HTTP-level API verification. |
| Frontend tests | Vitest and React Testing Library | Behaviour-focused component tests. |
| Browser checks | Playwright, if needed | End-to-end verification of critical flows. |
| CI | GitHub Actions | Simple dependency, test, lint, and build pipeline. |

## Deliberately excluded

- Python or Ruby, because they would introduce an unnecessary language switch.
- Next.js, because the requested frontend is a single-page application and Vite is simpler here.
- MongoDB, because relational constraints and transactions are central to inventory correctness.
- Redux Toolkit, unless real cross-page complexity appears; React context and local state should initially be enough.
- Microservices, queues, caching, and container orchestration.

## Open setup dependency

Git metadata is currently read-only in this environment, so repository initialization must be completed where Git write access is available.
