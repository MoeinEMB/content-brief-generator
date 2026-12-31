# Content Brief Generator (`content-brief-generator`)

> A deterministic, **rule-based Persian Content Brief Generator** for SEO specialists, content strategists, and writers. Built with TypeScript and React — **no API keys, no paid AI services, and no fake Google search metrics**.

![Content Brief Generator — Desktop Workbench](docs/assets/screenshot-desktop.png)

## Persian Summary | معرفی کوتاه فارسی

**بریف‌ساز محتوا** یک ابزار وب راست‌چین و فارسی برای تولید بریف محتوایی ساختارمند است که بدون نیاز به کلید API یا مدل هوش مصنوعی، بر پایه یک موتور قاعده‌مند شفاف (Rule-based) کار می‌کند. با وارد کردن کلمه کلیدی، نوع محتوا، مخاطب، هدف، لحن، تعداد کلمه و خط قرمزهای برند، می‌توانید یک بریف قابل ویرایش زنده بسازید، پیش‌نویس‌ها را در مرورگر ذخیره کنید و خروجی Markdown یا JSON بگیرید. این ابزار عمداً هیچ داده جعلی درباره حجم جست‌وجو یا رتبه گوگل نمایش نمی‌دهد.

## Live Demo

- **Online Demo (GitHub Pages):** [https://moeinemb.github.io/content-brief-generator/](https://moeinemb.github.io/content-brief-generator/)
- **Repository:** [https://github.com/MoeinEMB/content-brief-generator](https://github.com/MoeinEMB/content-brief-generator)
- **Local preview:** Follow the [Installation](#installation) instructions below.

## Why This Tool Exists

Many content brief tools either hide behind expensive subscriptions or fabricate keyword volumes, SERP scores, and claims. **Content Brief Generator** takes a practical, transparent approach:

- **100% Rule-based & Inspectable:** Every search intent classification exposes its exact matched keywords, weights, and scoring trace.
- **Built for Persian (RTL) Editorial Workflows:** Normalizes Arabic/Persian letter variants (`ی`/`ک`), Persian/Arabic digits, and half-spaces (نیم‌فاصله / ZWNJ) during rule matching.
- **Honest by Design:** Clearly warns when a topic touches YMYL (health, finance, legal), contains absolute/superlative claims, references prices or time-sensitive figures, or conflicts with brand restrictions.
- **Editable Document Canvas:** Writers and SEO leads can refine every generated section inline before exporting.

## Key Features

### Structured Inputs
- Primary keyword & chip-based secondary keywords (supports paste with commas, Arabic commas `،`, semicolons, or newlines)
- **6 Content Types:** Educational Guide (`مقاله آموزشی`), Product Page (`صفحه محصول`), Category Page (`صفحه دسته‌بندی`), Comparison (`مقایسه`), Buying Guide (`راهنمای خرید`), and Landing Page (`صفحه فرود`)
- Target audience, **4 Content Goals** (`educate`, `sell`, `lead`, `awareness`), custom/preset tone, and approximate word count (300–5,000)
- Brand name, mandatory points (`نکات اجباری`), and forbidden points / red lines (`نکات ممنوع`)

### Generated Brief Sections (All Editable Inline)
1. **Likely Search Intent (`قصد جست‌وجوی احتمالی`):** Classifies Informational, Commercial Investigation, Transactional, or Navigational intent (with optional secondary intent), detects intent–format mismatches, and includes an expandable **Rule Trace** table.
2. **Title & Meta Description Options:** Multiple angles with live character count evaluation and a simulated RTL SERP preview (explicitly labeled as visual simulation, not real Google ranking).
3. **H1 / H2 / H3 Content Outline:** Blueprint-driven per content type, extracts compared subjects automatically (e.g., `مقایسه X و Y`), distributes word budgets using largest-remainder rounding so H2 totals match `targetWordCount` exactly, assigns secondary keywords to relevant sections, and supports live editing/reordering/adding/removing H2 & H3 blocks.
4. **Related FAQs:** Contextual questions with concise answer-angle guidance.
5. **E-E-A-T Recommendations:** Checkable Experience, Expertise, Authoritativeness, and Trustworthiness prompts — automatically expanded for YMYL health, finance, or legal topics.
6. **Internal Linking Plan:** Anchor text suggestions mapped directly to generated H2 section titles.
7. **Primary & Secondary CTAs:** Aligned to the selected content goal, tone, and brand name.
8. **Pre-Publish SEO & Editorial Checklist:** Interactive progress-tracked list covering on-page SEO, Persian typography/ZWNJ, Schema.org suggestions, and auto-generated items from your mandatory & forbidden brand notes.
9. **Source-Needed Claims Warnings:** Flags YMYL domains, superlative/absolute terms, pricing/time-sensitive phrases, comparison neutrality rules, and conflicts between forbidden rules and keywords.

### Workflow & Export Tools
- **6 Realistic Industry Templates:** E-commerce buying guide, SaaS Kanban guide, health supplement comparison (`YMYL`), tax/legal landing page (`YMYL`), home appliance category page, and specialty coffee product page.
- **Browser Draft Persistence:** Auto-saves the active brief and lets users store, reload, and delete named drafts locally via `localStorage` (no server uploads).
- **One-Click Copy & File Export:** Live preview and download for **Markdown (`.md`, optional YAML frontmatter)** and **JSON (`.json`, versioned `schemaVersion: 1.0.0`)**.
- **Print / PDF Ready:** Dedicated `@media print` styles output a clean editorial document.
- **Mobile-Friendly RTL UI:** Responsive desktop two-pane workbench and mobile pane switcher (`فرم ورودی‌ها` / `بریف تولیدشده`).

## Screenshots

| Desktop Workbench | Mobile View |
| --- | --- |
| ![Desktop](docs/assets/screenshot-desktop.png) | ![Mobile](docs/assets/screenshot-mobile.png) |

## Architecture

The project keeps the rule engine completely decoupled from React so it can be tested in Node and reused independently:

```text
content-brief-generator/
├── .github/workflows/ci.yml      # GitHub Actions: typecheck, lint, test, build
├── docs/assets/                  # Real application screenshots
├── public/favicon.svg            # Bespoke editorial terracotta favicon
├── src/
│   ├── core/                     # Pure, framework-free TypeScript rule engine
│   │   ├── types.ts              # Domain types, labels & presets
│   │   ├── normalize.ts          # Persian normalization, ZWNJ matching, slugify
│   │   ├── intent.ts             # Heuristic intent classifier + rule trace
│   │   ├── metadata.ts           # Title & Meta generator + length evaluator
│   │   ├── outline.ts            # Outline blueprints & exact word budget allocator
│   │   ├── guidance.ts           # FAQs, E-E-A-T, links, CTAs, checklist & warnings
│   │   ├── generator.ts          # Brief orchestrator
│   │   ├── markdown.ts           # Markdown & JSON exporters
│   │   ├── templates.ts          # 6 industry starter templates
│   │   └── validation.ts         # Input & stored-draft runtime checks
│   ├── state/storage.ts          # Resilient localStorage draft manager
│   ├── components/               # Accessible RTL React UI components
│   ├── styles/index.css          # Tailwind v4 + editorial design tokens + print CSS
│   ├── App.tsx                   # Workbench orchestration
│   └── main.tsx                  # Self-hosted Vazirmatn & JetBrains Mono entry
└── tests/                        # Vitest unit tests
```

## Tech Stack

- **TypeScript 5** (strict mode)
- **React 19** + **Vite**
- **Tailwind CSS v4** with logical RTL properties (`ms-`, `me-`, `ps-`, `pe-`, `border-s-`)
- **Self-hosted Fonts:** `@fontsource/vazirmatn` & `@fontsource/jetbrains-mono` (no external CDN dependency at runtime)
- **Icons:** `lucide-react`
- **Testing & Quality:** Vitest, ESLint (flat config), GitHub Actions CI

## Installation

### Prerequisites
- Node.js 20+ (tested on Node 22/24)
- npm 10+

### Setup

```bash
git clone https://github.com/MoeinEMB/content-brief-generator.git
cd content-brief-generator
npm install
```

No `.env` file or API key is required for v1.

## Usage

```bash
# Start local development server
npm run dev

# Build production static bundle into dist/
npm run build

# Preview production bundle locally
npm run preview
```

## Testing & Quality Checks

```bash
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint flat-config check
npm test            # Vitest unit tests (core engine, Markdown/JSON export, storage)
npm run check       # Runs typecheck + lint + test + build together
```

Unit tests cover:
- Persian character/digit/ZWNJ normalization, deduplication, slugifying, and comparison-subject extraction
- Search intent classification, secondary blended intent, brand navigational signals, and intent–format mismatch warnings
- Exact proportional word-budget distribution across all 6 content types, heading personalization, secondary keyword assignment, and long-form scaling
- YMYL domain detection, E-E-A-T expansion, brand rule checklist generation, internal link anchoring, and claim/conflict warnings
- Markdown export (with/without frontmatter, table pipe escaping), JSON schema output, and export filename creation
- Full brief generation across all industry templates and resilient `localStorage` draft handling

## Limitations (Honest Scope)

- **No Live SERP / Search Volume Data:** Does not query Google Search Console, Keyword Planner, or third-party SEO APIs. Search intent and title/meta length checks are transparent heuristics.
- **No AI Copy Generation:** Generates structured guidance, editorial prompts, and outlines — not finished articles.
- **Persian Rule Dictionaries:** While common Persian and English SEO modifiers are covered, unusual phrasing may classify with lower confidence (which the UI openly labels).
- **Local-Only Persistence:** Drafts live in browser `localStorage` and are not synced across devices; use Markdown or JSON downloads to share or archive briefs.

## Roadmap

- [ ] JSON brief import (re-open downloaded `.json` briefs directly in the editor)
- [ ] Optional Persian half-space (ZWNJ) auto-check inside edited titles and H1/H2 fields
- [ ] Custom user-saved templates alongside built-in industry templates
- [ ] Keyboard shortcuts for switching views and copying Markdown
- [ ] Optional integration with an open Search Console CSV export (opt-in, client-side only)

## License

Released under the [MIT License](LICENSE).
