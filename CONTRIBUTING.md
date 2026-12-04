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
- Add or update tests for behaviour changes, and a line under `[Unreleased]`
  in [CHANGELOG.md](./CHANGELOG.md).
- Public API changes need a docs update in `docs/react-api.md`.

## Releasing (maintainers)

1. Move `[Unreleased]` entries into a new version section in `CHANGELOG.md`.
2. `npm version <patch|minor|major>` (creates the tag).
3. `git push --follow-tags`. The **Release** workflow publishes to npm with
   provenance when the `NPM_TOKEN` secret is set. Or publish locally with
   `npm publish --access public`.
