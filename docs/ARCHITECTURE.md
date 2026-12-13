# Architecture Overview

LIFEBridge AI uses a modular React 19 + TypeScript + Vite + Tailwind CSS frontend paired with lightweight Vercel Serverless Functions (`api/analyze.ts`, `api/health.ts`) so `GEMINI_API_KEY` remains strictly server-side in production.

## Directory Structure

| Path                        | Responsibility                                                                                                                                                                                    |
| :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `api/`                      | Vercel serverless handlers (`analyze.ts`, `health.ts`) delegating to shared hardened pipeline helpers.                                                                                            |
| `src/pages/`                | Lazy-loaded `LandingPage.tsx` (`/`) and `DashboardPage.tsx` (`/dashboard`) routed via native History API (`useAppRoute.ts`).                                                                      |
| `src/components/landing/`   | Full-viewport editorial hero (`HeroSection.tsx`), sticky scroll-driven zig-zag story bridge (`BridgeStorySection.tsx`), and scroll-animated radial feature tree (`FeaturesSection.tsx`).          |
| `src/components/dashboard/` | Multimodal `InputStudio.tsx`, `BentoStatusGrid.tsx`, `ActionPlanner.tsx`, `VerifiedResourcesPanel.tsx`, and printable `ShareableReportCard.tsx`.                                                  |
| `src/components/layout/`    | `Navbar.tsx`, accessible `SettingsModal.tsx` (`SessionKeyForm.tsx`), and `HistoryDrawer.tsx`.                                                                                                     |
| `src/data/`                 | Audited `verifiedResources.ts` & `verifiedResourcesPrimary.ts`, demo scenarios/samples, bilingual UI strings (`i18n.ts`), and landing story/tree specs.                                           |
| `src/services/`             | Frontend API client (`geminiService.ts`) with 10-entry in-memory LRU cache, duplicate in-flight deduplication, 35s timeout, and `AbortController`.                                                |
| `src/utils/`                | Shared validation (`validators.ts`), prompt construction (`promptBuilder.ts`), Canvas image compression & audio encoding (`imageProcessor.ts`), `geminiRunner.ts`, and `analyzeServerHandler.ts`. |
| `src/hooks/`                | State/UI hooks for dashboard orchestration, draft media, voice recording, speech synthesis, history persistence, theme, scroll progress, and dialog focus trapping.                               |

## Dual-Key Execution Flow

1. **Production (Vercel):** Browser sends `POST /api/analyze` without exposing any secret; `api/analyze.ts` reads `process.env.GEMINI_API_KEY`.
2. **Local Vite Development (`npm run dev`):** Custom `vite.config.ts` dev middleware loads `.env` server-side in Node via `loadEnv` so local runs behave identically to production without exposing `GEMINI_API_KEY` to browser bundles.
3. **Optional Session Override:** If a user enters a key in `API Settings`, it is stored in React memory / `sessionStorage` only and sent in the `x-gemini-api-key` header (or used directly if `/api/analyze` returns `404` on a static-only host).
4. **Offline Demo Preview:** Sample Flood Rescue output loads deterministically from `src/data/demoSampleAnalysis.ts` with zero API calls.

## Modularity & Code Quality Rule

Every `.ts`/`.tsx` source file in `src/` and `api/` is kept modular and strictly **≤ 150 lines**, enforced alongside `strict: true`, `noUncheckedIndexedAccess: true`, type-aware ESLint, Prettier, and `knip` dead-code checking.
