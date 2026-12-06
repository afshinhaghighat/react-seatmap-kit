# Contributing

Thanks for helping improve react-seatmap-kit!

## Setup

```bash
git clone https://github.com/afshinhaghighat/react-seatmap-kit.git
cd react-seatmap-kit
npm install
npx playwright install chromium   # for the E2E tests
npm run dev                       # demo at http://localhost:5173/react-seatmap-kit/
```

## Before you open a pull request

```bash
npm run typecheck
npm test
npm run test:e2e
npm run build && npm run smoke
```

- Keep selection rules in `src/selection.ts` (plain TypeScript) so the map,
  list and summary stay consistent.
- New UI must work by keyboard and touch, and must not rely on colour alone.
  See [docs/accessibility.md](./docs/accessibility.md).
- Add or update tests for behaviour changes.
- Add a changeset with `npx changeset`: `patch` for fixes, docs and demo changes, `minor` for new features. Write one line for the changelog.
- Public API changes need a docs update in `docs/react-api.md`.

## Releasing (maintainers)

Merging to `main` keeps a **Version packages** pull request up to date; merging that pull request tags the version and publishes the GitHub Release. See [RELEASING.md](./RELEASING.md).
