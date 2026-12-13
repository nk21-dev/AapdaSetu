# LIFEBridge AI (लाइफब्रिज AI — From Crisis to Action)

**LIFEBridge AI** converts chaotic, unstructured emergency inputs—hurried texts, scene photos, screenshots, GPS hints, and Hindi/English voice notes—into clear step-by-step action plans, shareable Situation Reports (SitReps), and verified Indian emergency contacts in seconds.

> **AI Decision-Support & Safety Notice:** LIFEBridge AI provides structured triage guidance to assist calm decision-making. User-reported facts (headcounts, injuries, locations) are unverified. **In immediate danger, call `112` (ERSS) first and follow local responders.**

---

## Problem Statement Alignment ("From Crisis to Action")

| Capability                                     | Implementation in LIFEBridge AI                                                                                                                                                                                                                                                      |
| :--------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. Multimodal Input Studio**                 | Accepts free-form text (≤ 5,000 chars), up to 4 client-compressed scene photos (`Ctrl+V` screenshot paste, drag/drop, picker), GPS/area hints, and live or uploaded Hindi/English voice notes.                                                                                       |
| **2. Structured Gemini AI Triage**             | Uses `@google/genai` with `gemini-4-hydrogen` (automatic `gemini-3.8-flash` fallback), strict JSON `responseSchema`, urgency classification (`P0`–`P3`), risk extraction, and responder readiness questions.                                                                         |
| **3. Interactive Step-by-Step Action Planner** | Organizes actions into **Do First (0–5 min)**, **Next Steps (5–30 min)**, and **Do Not Do** safety warnings with checkable completion progress.                                                                                                                                      |
| **4. Verified Resource Connection**            | AI outputs category keys (`recommendedResourceKeys`) only; phone numbers (`112`, `108`, `101`, `1070`, `011-1078` NDMA, `+91-9711077372` NDRF, `1098`, `1091`/`181`, `14567`, `14416`) and portals load strictly from audited [verifiedResources.ts](src/data/verifiedResources.ts). |
| **5. Shareable Situation Reports (SitRep)**    | One-tap **Copy Summary**, **WhatsApp Share** (`https://wa.me`), and clean A4 **Print / Save PDF** reports with clear location provenance.                                                                                                                                            |
| **6. English + Hindi Bilingual Support**       | Native **EN                                                                                                                                                                                                                                                                          | हिंदी** UI, demo scenarios, triage output, SitRep, and Web Speech API (`en-IN` / `hi-IN`) **Read Aloud** voice guidance. |

---

## System Architecture

```mermaid
flowchart LR
  Input["Multimodal Intake\nText + Photos (<=4) + Voice + GPS"] --> ValidateClient["Zod + Canvas Compression\n(src/utils/imageProcessor.ts)"]
  ValidateClient --> CacheCheck["In-Memory LRU Cache\n+ AbortController"]
  CacheCheck -->|"POST /api/analyze"| ServerGuard["Server Endpoint (api/analyze.ts)\nRate Limit + Zod + <untrusted_user_report>"]
  ServerGuard --> PrimaryModel["Gemini Primary\ngemini-4-hydrogen"]
  PrimaryModel -->|"Fallback on failure"| FallbackModel["Gemini Fallback\ngemini-3.8-flash"]
  PrimaryModel --> OutputZod["Strict Output Zod Guard\nDrops Unknown Resource Keys"]
  FallbackModel --> OutputZod
  OutputZod --> Directory["Audited Official Directory\n(verifiedResources.ts)"]
  Directory --> UI["Action Plan + Verified 1-Tap Helplines\n+ WhatsApp / Print SitRep"]
```

For file-level design details, see [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

---

## Security & Anti-Hallucination Highlights

- **Server-Side Key Protection:** Production deployments on Vercel read `GEMINI_API_KEY` inside serverless `api/analyze.ts` (never bundled in client JavaScript). An optional user-entered override key lives in `sessionStorage` / React memory only.
- **Zero Fabricated Contacts:** Gemini never writes phone numbers or URLs into the directory—only verified keys mapped to `src/data/verifiedResources.ts` with allowlisted `https:` / `tel:` links via `isSafeHref()`.
- **Prompt-Injection Defense:** Untrusted user reports are wrapped inside `<untrusted_user_report>...</untrusted_user_report>` with embedded closing tags neutralized (`wrapUntrustedUserText()`).
- **Strict Security Headers:** Configured in `vercel.json` (`Content-Security-Policy` without `'unsafe-inline'` scripts, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`).

---

## Local Development Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure local server-side Gemini API key (optional; Demo mode works without a key)
cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your_key_here

# 3. Start Vite dev server (includes local /api/health & /api/analyze middleware)
npm run dev
```

### Verification Commands

```bash
npm run typecheck      # Strict TypeScript check (strict + noUncheckedIndexedAccess)
npm run lint           # Type-aware ESLint (recommendedTypeChecked)
npm run knip           # Dead-code, unused exports, and unused dependency gate
npm run test:coverage  # Vitest + React Testing Library + vitest-axe WCAG checks
npm run build          # Production Vite build
npm run check          # Full CI gate: typecheck && lint && knip && test && build
```

---

## One-Click Vercel Deployment

1. Push the repository to GitHub (`main` branch).
2. Import the repository into [Vercel](https://vercel.com/new) (Vite + Serverless `api/` detected automatically).
3. Add **`GEMINI_API_KEY`** under **Project Settings → Environment Variables**.
4. Deploy—all SPA routes (`/` landing page and `/dashboard` command center) and `/api/analyze` + `/api/health` functions work out of the box.

---

## License

Released under the [MIT License](LICENSE).
