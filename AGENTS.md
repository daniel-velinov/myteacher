# Repository Guidelines

## Project Structure & Module Organization

Моят учител is a Next.js App Router application with React, TypeScript, and plain CSS.

- `src/app/` contains routes, stylesheets, and imported page assets. Math lessons are under `/urok`, Bulgarian lessons under `/balgarski`, and games under `/igri`.
- `src/components/` contains the lesson, exercise, and game interfaces and browser-local progress. `lesson-practice.tsx` is shared by math and Bulgarian exercises.
- `src/math/`, `src/bulgarian/`, and `src/games/` contain catalogs and task or round generators. `src/learning/` contains shared question types.
- `public/` contains files served directly, including exercise sounds. `tests/` contains tests for catalogs, generated tasks, and game rounds. Keep fixtures with the tests that use them.

Keep generated output and local configuration out of version control. Update `.gitignore` when introducing tooling that generates new local files.

## Build, Test, and Development Commands

Run the following commands from the repository root with Node.js 22.18 or newer and npm. Local development works without environment variables or the reference textbook PDFs.

| Command | Purpose |
| --- | --- |
| `npm ci` | Install dependencies from `package-lock.json`. |
| `npm run dev` | Start the development server. Use `npm run dev -- --port 3001` when port 3000 is occupied. |
| `npm test` | Run the Node.js test suite. |
| `npm run typecheck` | Generate Next.js route types and run TypeScript checks. |
| `npm run build` | Create the production build. |
| `npm start` | Serve the production build on `127.0.0.1:3000`. |

## Coding Style & Naming Conventions

Follow the surrounding TypeScript, JSX, and CSS conventions. Use descriptive names and keep unrelated formatting out of feature and bug-fix diffs. Reuse shared exercise components when changing behavior common to both subjects. Keep Bulgarian interface copy consistent with the surrounding screens and preserve the English words and instructions used in the English matching game.

For educational content changes, check the relevant printed pages in the textbook editions listed in `README.md`. Match the exercise skill, number range, and methods already introduced at that point in the book. Use original examples. Check all lessons that share a generator before expanding its range or changing its teaching method.

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `tests/*.test.ts`. Existing tests import source files using relative paths with `.ts` extensions. Add tests for new behavior and regressions where practical. For interface changes, check the affected page at desktop and mobile widths and exercise the interaction in the browser. Run the relevant checks before opening a pull request and report which commands you ran.

## Deployment

Use `bash deploy/publish.sh` from `/opt/myteacher` to publish a requested production update. The script runs tests and a production build, creates a release in `.deployment/releases/`, switches `.deployment/current`, and restarts the `myteacher.service` user service. It rolls back to the previous release if the restart or homepage health check fails. Verify the affected route after publishing. See `README.md` for service commands and manual rollback.

## Commit & Pull Request Guidelines

Use short, imperative commit subjects such as `Document local setup`. In pull requests, describe the change and how you verified it, link a related issue when available, and include screenshots for visible interface changes.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
