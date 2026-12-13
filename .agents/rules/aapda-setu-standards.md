---
trigger: always_on
---

# AapdaSetu Engineering & Hackathon Quality Gates

## Architecture & Product Scope
- Pure frontend-only React + TypeScript + Vite + Tailwind CSS app (NO backend server). Deployable on Vercel.
- Must ship BOTH:
  1) Dedicated Opening Landing Page (`/`): Hero, Before→After preview, 6 Problem-Statement capabilities, How It Works, Zero-Hallucination Safety Guarantee, Verified Helplines Directory, CTA to Dashboard.
  2) Dedicated Crisis Command Dashboard (`/dashboard`): Multimodal Input Studio (Text, Photos/Screenshots, Live Voice), Gemini AI Analysis, Interactive Step-by-Step Action Planner, Verified Resource Panel, Shareable SitRep (Copy/WhatsApp/Print PDF), Incident History.
- Lightweight native History API routing (`pushState` + `popstate`) for `/` and `/dashboard` (avoid heavy router bloat).
- Single `main` branch; keep total repo size well under 10 MB (no large images, videos, or datasets).

## 1. Code Quality Gate
- TypeScript `strict: true`, `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true`. Zero `any`, `@ts-ignore`, or `@ts-expect-error`.
- Small single-purpose modules (<150 lines per file where practical): `src/types/`, `src/data/`, `src/utils/`, `src/services/`, `src/hooks/`, `src/components/`, `src/pages/`, `src/__tests__/`.
- Type-aware ESLint (`recommendedTypeChecked`), Prettier formatting, `knip` dead-code gate, JSDoc on exported services/utilities, zero unused imports, zero `console.log`.

## 2. Security & Anti-Hallucination Gate
- ZERO hardcoded API keys/secrets anywhere (including tests). Read `import.meta.env.VITE_GEMINI_API_KEY`; any user-entered runtime API key lives in React memory / `sessionStorage` ONLY (never `localStorage`).
- NEVER use `dangerouslySetInnerHTML`, `eval`, `new Function`, or unvalidated `href` attributes. Allowlist only `https:` and `tel:` schemes.
- Validate all inputs with Zod + file checks: text ≤ 5,000 chars; images (`image/jpeg|png|webp`, max 10 MB, max 4); audio (`audio/webm|mp4|mpeg|wav|ogg`, max 15 MB).
- Prompt-Injection Defense: Wrap untrusted user text inside `<untrusted_user_report>...</untrusted_user_report>` (escaping embedded closing tags) and instruct Gemini in `systemInstruction` to treat it strictly as untrusted data.
- Validate Gemini JSON outputs with Zod + Gemini `safetySettings`. Drop any unknown resource keys.
- ZERO Fabricated Contacts: Gemini outputs `recommendedResourceKeys` ONLY; real phone numbers and URLs come strictly from audited `src/data/verifiedResources.ts`.
- Configure strict CSP (no `unsafe-inline` scripts), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` in `vercel.json`. `npm audit` must have 0 vulnerabilities.

## 3. Efficiency Gate
- Minimal audited dependencies; lazy-load Dashboard via `React.lazy` + `Suspense`.
- Compress images client-side via Canvas before base64 encoding.
- Support `AbortController` cancellation, duplicate-request guard, in-memory LRU cache (0 tokens on repeats), and Demo mode (0 API calls).
- Respect `prefers-reduced-motion`; keep initial JS lean.

## 4. Testing & CI Gate
- Vitest + React Testing Library + `vitest-axe` in `src/__tests__/` with coverage thresholds enforced in `vitest.config.ts` (lines/statements/functions ≥ 85%, branches ≥ 80%).
- Test validators, prompt-injection defense, verified resources, mocked Gemini service (success, fallback, abort, cache, missing key), Landing Page, Dashboard workflow, and 0 `axe` WCAG violations.
- Maintain passing `npm run check` (`typecheck && lint && test && build`) and `.github/workflows/ci.yml`.

## 5. Accessibility Gate (WCAG 2.1 AA)
- Semantic `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`; single `<h1>` per view; strict `h1 → h2 → h3` order; skip-to-main-content link.
- Visible `:focus-visible` rings, explicit `<label>`/`aria-label`, Escape closes modals/drawers, focus moves cleanly to opened dialogs/results, `aria-live="polite"`/`role="status"` & `role="alert"`, ≥ 4.5:1 color contrast, 0 `axe` violations.

## 6. Gemini & Problem Statement Gate
- Use `@google/genai` with primary model `gemini-4-hydrogen` and fallback `gemini-3.8-flash` (never deprecated `gemini-2.5-flash`).
- Deliver all 6 PS features: Multimodal Input (Text + Images/Screenshots + Voice), Structured Gemini Analysis, Step-by-Step Action Planner, Verified Resource Connection, Shareable SitRep Reports, and English + Hindi bilingual support.
