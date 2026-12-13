# Contributing to LIFEBridge AI

Thank you for helping improve **LIFEBridge AI**! Please follow these engineering standards before opening a pull request:

## Code & Architecture Standards

- **File Size Limit:** Keep every `.ts`/`.tsx` source file small, single-purpose, and **≤ 150 lines**. Extract focused helpers or subcomponents rather than growing existing files.
- **Strict TypeScript:** `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Zero `any`, `@ts-ignore`, or `@ts-expect-error`.
- **Zero Hardcoded Secrets:** Never commit `.env` files, real API keys, or credentials—use placeholder tokens in tests and `.env.example` for documentation.
- **Zero Fabricated Contacts:** Official Indian emergency numbers and relief portals live exclusively in `src/data/verifiedResources.ts` and `src/data/verifiedResourcesPrimary.ts`. Always include authoritative `.gov.in` or verified NGO sources when proposing updates.
- **Accessibility (WCAG 2.1 AA):** Preserve semantic landmarks (`<header>`, `<nav>`, `<main>`, `<footer>`), single `<h1>` per route, ≥ 4.5:1 contrast in Light and Dark themes, keyboard navigation, `prefers-reduced-motion` support, and 0 `axe` violations.

## Local Quality Gate Checklist

Run all checks locally and ensure zero errors before submitting a PR:

```bash
npm run format:check
npm run check
npm run test:coverage
```
