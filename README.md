# ronniechong.github.io

Terminal-style interactive portfolio. React + Vite + xterm.js, deployed to
GitHub Pages via GitHub Actions on every push to `master`.

## Development

```
npm install
npm run dev
```

## Commands

`help`, `whoami`, `ls pages/`, `ls projects/`, `cat <page>`, `open <project>`, `stats`, `contact`

## Testing

Unit and component tests run on Vitest with MSW (`msw/node`) mocking the
`stats` command's `/data/live.json` fetch; E2E tests run on Playwright and
reuse the same MSW handlers through `@msw/playwright`.

```
npm run test            # Vitest unit + component tests
npm run test:watch      # Vitest in watch mode
npm run test:e2e        # Playwright E2E (builds + serves dist on :4174)
```

Shared mocks live in `src/mocks/handlers.ts`; per-test network overrides use
`server.use()` (Vitest) or `network.use()` (Playwright).

