---
applyTo: "tests/**,**/*.test.ts,**/*.spec.ts,vitest.config.ts,playwright.config.ts"
---

# Tests

- Unit tests (Vitest) live in `tests/unit/` and test pure functions from `src/lib` (`@/` alias works). They must be deterministic and **offline**: use `data/fixtures/` or mock `fetch` with `vi.stubGlobal`/`vi.spyOn`; never call `api.nbp.pl`.
- Use the real files in `data/` for import tests and assert the expected findings and valid-position counts from `docs/plan.md` §3.5. Assert on issue `code`, `positionId` and `row`, not on message wording.
- Monetary assertions: `toBeCloseTo(value, 2)`; compute expected values by hand from the fixture rates.
- E2E tests (Playwright) live in `tests/e2e/`; `playwright.config.ts` starts the dev server with `RATES_SOURCE=fixture`, so results are stable. Use role/label/text locators (`getByRole`, `getByLabel`), not CSS classes.
- Do not delete, skip (`.skip`/`.only`) or weaken a failing test to get green — fix the code or explain why the test is wrong.
- Run `npm test` after every change in `src/lib`; run `npm run test:e2e` after UI changes (`npm run setup:browsers` first if needed).
