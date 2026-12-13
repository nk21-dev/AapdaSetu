# AapdaSetu (आपदासेतु)
### From Crisis to Action

<p align="center">
  A multimodal AI-powered crisis triage application designed to turn scattered emergency information into structured, actionable guidance.
</p>

<p align="center">
  <a href="https://life-bridge-ai-three.vercel.app">Live Application</a> ·
  <a href="https://github.com/nk21-dev/LIFEBridge-AI">Source Code</a>
</p>

---

## 01. Overview

During an emergency, information rarely arrives in a structured format. People share incomplete messages, photographs, voice notes, and location details, often in different languages.

**AapdaSetu** brings these inputs together and helps turn them into:

- Structured AI-assisted risk assessments.
- Prioritized emergency action plans.
- Verified Indian emergency contacts.
- Shareable situation reports.
- Guidance in English and Hindi.

The application has two primary interfaces:

- **Landing Page (`/`):** An interactive experience featuring a scroll-driven story and feature tree that introduces the application's purpose and capabilities.
- **Crisis Dashboard (`/dashboard`):** A multimodal emergency workspace with light and dark themes, Read-Aloud voice guidance, WhatsApp sharing, and A4 Print/Save PDF situation reports.

The central engineering principle is:

> **AI analyzes. Code verifies. People make the decisions.**

---

## 02. System Architecture

The application follows a client-server architecture. The frontend handles user interaction and media preparation, while serverless API endpoints process requests and communicate with Gemini.

```mermaid
flowchart TB
    subgraph CLIENT["CLIENT LAYER"]
        USER["User"]
        UI["React 19 + TypeScript"]
        DASH["Crisis Dashboard"]
        INPUT["Text / Photos / Audio / GPS"]
        PRE["Media Preparation"]

        USER --> UI
        UI --> DASH
        DASH --> INPUT
        INPUT --> PRE
    end

    subgraph SERVER["SERVERLESS BACKEND - VERCEL"]
        API["POST /api/analyze"]
        RATE["Request Controls"]
        VALIDATE["Zod Input Validation"]
        PROMPT["Prompt Construction"]
        MODEL["Gemini Integration"]
        OUTPUT["Output Validation"]

        API --> RATE --> VALIDATE --> PROMPT --> MODEL --> OUTPUT
    end

    subgraph TRUST["TRUST AND RESOURCE LAYER"]
        RESOLVER["Verified Resource Resolver"]
        DIRECTORY[("Audited TypeScript Directory")]
        RESPONSE["Structured Response"]

        RESOLVER --> DIRECTORY
        DIRECTORY --> RESPONSE
    end

    subgraph EXTERNAL["EXTERNAL SERVICE"]
        GEMINI["Google Gemini API"]
    end

    PRE -->|"HTTPS JSON / Media Payload"| API
    MODEL <-->|"Model Request / Response"| GEMINI
    OUTPUT --> RESOLVER
    RESPONSE -->|"Triage + Actions + Resources"| UI

    classDef client fill:#172554,stroke:#60A5FA,color:#fff
    classDef server fill:#312E81,stroke:#A78BFA,color:#fff
    classDef trust fill:#064E3B,stroke:#34D399,color:#fff
    classDef external fill:#78350F,stroke:#FBBF24,color:#fff

    class USER,UI,DASH,INPUT,PRE client
    class API,RATE,VALIDATE,PROMPT,MODEL,OUTPUT server
    class RESOLVER,DIRECTORY,RESPONSE trust
    class GEMINI external
```

---

## 03. Emergency Request Lifecycle

This diagram explains how an emergency report moves through the application, from initial input to the final situation report.

```mermaid
flowchart TD
    A([Emergency Report]) --> B["Collect User Inputs"]
    B --> C{"Available Inputs?"}

    C -->|"Text"| D["Text Processing"]
    C -->|"Photos"| E["Image Preparation"]
    C -->|"Voice"| F["Audio / Transcription"]
    C -->|"Location"| G["Location Handling"]

    D --> H["Prepare Analysis Request"]
    E --> H
    F --> H
    G --> H

    H --> I["Send Request to Serverless API"]
    I --> J["Validate Request with Zod"]
    J --> K["Construct Gemini Prompt"]
    K --> L["Gemini Analysis"]

    L --> M["Validate Structured Model Output"]
    M --> N["Return Recommended Resource Keys"]
    N --> O["Resolve Keys in Frontend"]
    O --> P["Build Final Crisis Response"]

    P --> Q["Risk Assessment"]
    P --> R["Do First / Next Steps"]
    P --> S["Do Not Do Warnings"]
    P --> T["Emergency Contacts"]
    P --> U["Situation Report"]

    Q --> V([Display Results])
    R --> V
    S --> V
    T --> V
    U --> V
```

### Processing stages

| Stage | Responsibility |
|---|---|
| Input collection | Accept emergency details in multiple formats. |
| Preparation | Process images, audio, and location information. |
| API validation | Validate incoming data before analysis. |
| AI analysis | Use Gemini to interpret the supplied information. |
| Output validation | Check the structure and validity of the model response. |
| Resource resolution | Resolve recommended resource keys against the frontend's verified resource directory. |
| Response generation | Present the triage, action plan, contacts, and report. |

---

## 04. Trust Architecture: AI vs Verified Data

One of the most important design decisions in AapdaSetu is separating AI-generated analysis from emergency contact information.

The model should not invent emergency phone numbers.

```mermaid
flowchart TB
    INPUT["Emergency Report"] --> AI["Gemini Analysis"]

    subgraph AI_LAYER["AI ANALYSIS"]
        AI --> TRIAGE["Risk Assessment"]
        AI --> ACTION["Recommended Actions"]
        AI --> KEYS["Resource Category Keys"]
    end

    subgraph VERIFIED_LAYER["APPLICATION-CONTROLLED RESOURCES"]
        KEYS --> RESPONSE["API Returns Recommended Resource Keys"]
        RESPONSE --> LOOKUP["Frontend Resource Key Resolver"]
        LOOKUP --> DIRECTORY[("src/data/verifiedResources.ts")]
        DIRECTORY --> CONTACTS["Verified Contact Records"]
    end

    TRIAGE --> RESULT["Final Structured Response"]
    ACTION --> RESULT
    CONTACTS --> RESULT

    RESULT --> USER["User Interface"]

    classDef ai fill:#312E81,stroke:#A78BFA,color:#fff
    classDef verified fill:#064E3B,stroke:#34D399,color:#fff
    classDef result fill:#172554,stroke:#60A5FA,color:#fff

    class AI,TRIAGE,ACTION,KEYS ai
    class RESPONSE,LOOKUP,DIRECTORY,CONTACTS verified
    class RESULT,USER result
```

### Why this matters

- Gemini handles interpretation and decision-support guidance.
- Emergency contact numbers are maintained in application code.
- The API returns standardized resource category keys rather than AI-generated phone numbers.
- The React frontend resolves those keys using `src/data/verifiedResources.ts`.
- User-reported details are distinguished from verified information.
- Triage levels are decision-support labels, not official emergency dispatch classifications.

### Emergency resources

The application maintains an audited directory of Indian emergency resources, including:

| Service | Number |
|---|---:|
| Emergency Response | 112 |
| Ambulance | 108 |
| Fire | 101 |
| State Disaster Control Room | 1070 |
| District Emergency Operations Centre | 1077 |
| NDMA | 011-1078 |
| NDRF | +91-9711077372 |
| Child Helpline | 1098 |

Refer to official government sources for current contact details before relying on them.

---

## 05. Deployment Architecture

AapdaSetu uses Vercel for hosting the frontend and serverless API functionality. Gemini requests are made from the backend so that the API key is not exposed in the browser bundle.

The API returns recommended resource keys. The React frontend resolves those keys using its local verified resource directory.

```mermaid
flowchart TB
    BROWSER["User Browser"]

    subgraph VERCEL["VERCEL DEPLOYMENT"]
        FRONTEND["React Frontend"]
        API["Serverless API"]
        ENV["Environment Variables"]
    end

    GEMINI["Google Gemini API"]
    DIRECTORY[("src/data/verifiedResources.ts")]

    BROWSER -->|"HTTPS"| FRONTEND
    FRONTEND -->|"POST /api/analyze"| API
    ENV -.->|"GEMINI_API_KEY"| API

    API <-->|"Authenticated API Request"| GEMINI

    API -->|"recommendedResourceKeys"| FRONTEND
    FRONTEND --> DIRECTORY
    DIRECTORY -->|"Resolved emergency contacts"| FRONTEND

    FRONTEND --> BROWSER
```

### Deployment responsibilities

| Component | Responsibility |
|---|---|
| Vercel frontend | Serves the React application. |
| Serverless API | Handles analysis requests and backend validation. |
| Environment variables | Stores server-side API credentials. |
| Gemini API | Provides multimodal AI analysis. |
| Frontend resource directory | Resolves recommended resource keys into application-controlled emergency contacts. |

---

## 06. Technology Stack

```mermaid
flowchart LR
    subgraph FRONTEND["Frontend"]
        REACT["React 19"]
        TS["TypeScript"]
        VITE["Vite"]
        TAILWIND["Tailwind CSS"]
    end

    subgraph BACKEND["Backend"]
        VERCEL["Vercel Functions"]
        ZOD["Zod"]
    end

    subgraph AI["AI"]
        GENAI["@google/genai"]
        GEMINI["Google Gemini"]
    end

    subgraph QUALITY["Quality"]
        VITEST["Vitest"]
        RTL["Testing Library"]
        AXE["vitest-axe"]
        CI["GitHub Actions"]
    end

    REACT --> VERCEL
    TS --> ZOD
    VERCEL --> GENAI
    GENAI --> GEMINI
    VITEST --> RTL
    RTL --> AXE
    AXE --> CI
```

| Area | Technologies |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Backend | Vercel Serverless Functions |
| AI Integration | Google Gemini, `@google/genai` |
| Validation | Zod |
| Testing | Vitest, React Testing Library, vitest-axe |
| Code Quality | ESLint, Prettier, Knip |
| CI/CD | GitHub Actions |
| Hosting | Vercel |

---

## 07. Security and Reliability

AapdaSetu includes application-level safeguards intended to improve reliability when handling untrusted emergency reports.

- Server-side Gemini API key management.
- Input and output validation using Zod.
- Prompt-injection delimiters for user-submitted content.
- Request cancellation using `AbortController`.
- Duplicate-request protection.
- In-memory LRU caching.
- Per-IP rate limiting.
- Security headers and URL scheme restrictions.

---

## 08. Testing and Verification

The project includes automated tests and continuous integration checks.

Previously recorded results:

| Check | Recorded Result |
|---|---|
| Line coverage | Approximately 93% |
| Accessibility axe violations | 0 in tested suite |
| npm audit vulnerabilities | 0 at last audit |
| Type checking | Passed in recorded verification |
| Production build | Passed in recorded verification |

These are recorded project results, not a guarantee of future builds or production behavior.

---

## 09. Local Development

### Prerequisites

- Node.js 22+
- npm
- Google AI Studio API key

### Installation

```bash
git clone https://github.com/nk21-dev/LIFEBridge-AI.git
cd LIFEBridge-AI
npm install
```

### Environment configuration

Create a `.env` file in the project root:

```env
GEMINI_API_KEY=your_google_ai_studio_api_key
```

Do not commit your environment file or expose your API key in frontend code.

### Run locally

```bash
npm run dev
```

### Run checks

```bash
npm run check
npm run test:coverage
```

---

## 10. Future Development

- Expand the verified emergency resource directory.
- Improve triage quality across more emergency scenarios.
- Add additional Indian languages.
- Improve voice-based interaction and guidance.
- Enhance location-aware emergency resource discovery.
- Continue improving accessibility and reliability.

---

## 11. Safety Disclaimer

AapdaSetu provides AI-generated decision-support guidance based on user-submitted information. It is not an official emergency dispatch system and cannot independently verify on-ground conditions.

It does not replace emergency services, trained responders, or professional medical advice.

**In an immediate life-threatening emergency in India, contact 112 first.**

---

<p align="center">
  <strong>AapdaSetu — From Crisis to Action.</strong>
  <br/>
  Built to make emergency information easier to understand and act upon.
</p>
