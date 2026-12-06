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

## Testing Guidelines

Use `node:test` and `node:assert/strict` in `tests/*.test.ts`. Existing tests import source files using relative paths with `.ts` extensions. Add tests for new behavior and regressions where practical. For interface changes, check the affected page at desktop and mobile widths and exercise the interaction in the browser. Run the relevant checks before opening a pull request and report which commands you ran.

## Deployment

Use `bash deploy/publish.sh` from `/opt/myteacher` to publish a requested production update. The script runs tests and a production build, creates a release in `.deployment/releases/`, switches `.deployment/current`, and restarts the `myteacher.service` user service. It rolls back to the previous release if the restart or homepage health check fails. Verify the affected route after publishing. See `README.md` for service commands and manual rollback.

## Commit & Pull Request Guidelines

Use short, imperative commit subjects such as `Document local setup`. In pull requests, describe the change and how you verified it, link a related issue when available, and include screenshots for visible interface changes.
