# Security Policy

## Architectural Security Controls

1. **No Client-Bundled Secrets:** `GEMINI_API_KEY` is read server-side inside `api/analyze.ts` (and local Vite dev middleware) and is never prefixed with `VITE_` or included in client bundles. Optional user-supplied session keys are kept strictly in React memory / `sessionStorage` and cleared on tab close or explicit reset.
2. **Input Validation & Bounds:** All incoming reports are validated client-side and server-side using Zod (`CrisisInputSchema`) and MIME/size guards:
   - Text ≤ 5,000 characters, optional location ≤ 200 characters
   - Images: `image/jpeg`, `image/png`, `image/webp` only, max 4 images, max 10 MB per file (compressed via HTML5 Canvas before upload)
   - Audio: `audio/webm`, `audio/mp4`, `audio/mpeg`, `audio/wav`, `audio/ogg`, max 15 MB
3. **Prompt-Injection Defense:** Untrusted user text is wrapped inside `<untrusted_user_report>...</untrusted_user_report>` with embedded lookalike tags escaped (`wrapUntrustedUserText`), paired with system instructions directing Gemini to treat report text strictly as untrusted data.
4. **Output Validation & Anti-Hallucination:** Gemini responses are parsed against strict `CrisisAnalysisSchema` Zod schemas with `GEMINI_SAFETY_SETTINGS`. Any unknown `recommendedResourceKeys` are dropped; helpline phone numbers and URLs resolve exclusively from audited `src/data/verifiedResources.ts`.
5. **Safe Links & DOM Rendering:** Zero use of `dangerouslySetInnerHTML`, `eval`, or `new Function`. External and telephony links are strictly validated via `isSafeHref()` allowing only `https:` and `tel:` schemes.
6. **HTTP Headers & Rate Limiting:** `vercel.json` enforces strict CSP (`script-src 'self'`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy`. `analyzeServerHandler.ts` includes per-IP in-memory rate limiting (15 requests/minute).

## Reporting a Vulnerability

If you discover a security issue or inaccurate emergency directory entry, please open a private report with maintainers or file a security advisory on the repository without publishing live credentials or exploit payloads publicly.
