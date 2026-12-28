# Excuse Generator 3000

**Because reality is overrated.**

A deliberately ridiculous utility with a thoughtful implementation. Generate a clever excuse immediately, choose a predicament and tone, save favorites locally, or share a stable link. No account, backend, API key, analytics, or paid AI dependency.

## A small idea that won the room

Creator **Abhishek Verma** recounts that Excuse Generator 3000 began as an on-site project at **GitTogether, a Microsoft Meetups Event Hackathon in Bengaluru, India**, where the original prototype took **first place**. The event date, participation figures, and judging details have not been supplied and are not asserted here. No authentic event photos or certificates were present in the repository.

This is an independent project, with no Microsoft affiliation or endorsement. The achievement belongs to the original hackathon prototype; the features in this rebuild are newly implemented.

[Abhishek’s portfolio](https://axvrma.com) · [Source repository](https://github.com/axvrma/excuse-generator-3000)

Product screenshots: [desktop](docs/desktop.png) · [mobile](docs/mobile.png) · [dark theme](docs/dark.png). [Verified results and audit](docs/verification.md).

## The original and the rebuild

| Original hackathon prototype                 | Modernized application                                        |
| -------------------------------------------- | ------------------------------------------------------------- |
| One HTML file with inline CSS and JavaScript | Vite, React, TypeScript, composable components                |
| Single-button API generation                 | Six specific categories plus random, five tones               |
| Entirely dependent on the Excuser service    | Guaranteed local engine; opt-in legacy service                |
| No saved state                               | Local favorites (100) and recent history (30)                 |
| Basic text output                            | Clipboard, native share, stable URLs, PNG cards               |
| Minimal styling                              | Responsive light/dark design, keyboard access, reduced motion |

The original file is preserved in [`docs/original-prototype.html`](docs/original-prototype.html) as historical source. It is not shipped in the production output and still contains the original prototype’s unsafe HTML interpolation. Do not treat it as the maintained application.

## Features

- 4,800 curated category/tone/frame combinations. These are combinations of curated sentences and frames, not 4,800 independently written jokes or an LLM.
- Work, Meetings, College, Family, Social Plans, Technology, and Absolutely Random.
- Believable, Dramatic, Corporate, Ridiculous, and Passive-Aggressive tones.
- Secure random selection when available, injectable selection for deterministic tests, and immediate duplicate avoidance.
- Explicit save/remove controls, recent history, copy saved results, clear history, and confirmed clearing of all app-local data.
- Stable-ID local share links. Validated external-service text can be shared as URL-encoded text; share URLs discard unrelated parameters.
- Native sharing where available, clipboard fallback, then an accessible manual-copy dialog.
- Browser-generated PNG share cards using locally hosted fonts.
- System-aware light/dark theme with a persisted explicit preference.
- First-place origin story, original-versus-today comparison, and engineering notes.
- One deterministic Easter egg: the Konami code shown in the footer reveals a developer-themed legendary excuse. It ignores text inputs and never changes normal generation.

## Local development

Use **Node.js 22.12+** (the included `.nvmrc` selects Node 22) and npm.

```sh
nvm use
npm ci
npm run dev
```

Open the local URL printed by Vite. No environment variables are required for the generator. The repository’s lockfile pins the dependency tree.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run preview
```

`npm run build` outputs a static site to `dist/`. Vite’s preview server is for local verification, not production hosting; see the [official static deployment guide](https://vite.dev/guide/static-deploy.html).

## Architecture

```text
src/
  app/                  Application composition, feedback and interaction state
  components/           Header, hero, dialog, editorial story and footer
  data/catalog.ts       Curated sentences, tone frames and permanent IDs
  features/generator/   Pure selection engine, optional remote boundary, UI
  features/library/     Favorites/history presentation
  hooks/                Browser-local state and persistence
  lib/                  Storage validation, sharing and canvas export
  styles/               Design tokens, responsive styling, local font declarations
  types/                Category, tone, excuse, history and favorite contracts
```

Business logic is separate from rendering. The catalog is deterministic; only selection is random. IDs encode the category, tone, reason and frame indexes. **Append catalog entries; do not reorder or change published entries without preserving previous ID mappings.** Local links and stored favorites rely on those IDs.

React is the only UI runtime; Lucide provides tree-shaken icons. There is no animation framework, router, backend, or service worker. The two variable font families (Space Grotesk and DM Sans) are self-hosted Latin subsets, licensed under SIL Open Font License 1.1; their licenses are in the respective Fontsource packages. The editorial italic uses a system serif.

### Reliability and external generation

The original service is `https://excuser-three.vercel.app/v1/excuse/funny`. It responded during implementation, but availability and response quality are outside this project’s control.

Online generation defaults to **off**. Enabling it merely enables a separate **Try an online surprise** action. Only that action makes the request. It does not claim category/tone support: the endpoint returns random funny content. Normal generation always stays local.

The optional request has a 2.5-second deadline, omits credentials and referrer information, checks status/JSON shape/content length, rejects HTML/control characters and a set of unsuitable terms, and falls back locally. An instant local excuse remains usable while the optional request runs. New generation, selector changes, disabling online mode, or clearing data invalidates a pending result so it cannot overwrite newer choices. A conservative word filter is not a guarantee against every unsuitable remote result; keep online generation off for exclusively curated output.

### Persistence and privacy

Only this app’s versioned `eg3000:v1` localStorage key is used. Reads validate the schema and reconstruct local entries from their trusted catalog IDs. Invalid, duplicate, and unknown entries are discarded. Corrupt/unsupported storage starts with a clean state. Storage errors retain an in-memory experience and display a notice after a write fails.

Clearing all data removes the app’s key, resets theme/online preferences, and leaves unrelated site data alone. No excuses or preferences are sent to an application server. The opt-in service receives normal connection information, including the visitor’s IP; this is disclosed beside the control. Native OS sharing sends content to the user-selected destination. Shared URLs are public information to anyone holding the URL, and normal web hosts may log requested URLs. This app asks for no personal inputs.

### Accessibility

Semantic landmarks, heading hierarchy, a skip link, native keyboard-operable controls with `aria-pressed`, visible focus, named icon buttons, polite generated-content announcements, and native modal dialogs support keyboard and assistive-technology use. Dialogs trap focus and restore it on dismissal. Motion respects `prefers-reduced-motion`. Themes use contrasting foregrounds and backgrounds. Responsive layouts are exercised at 360, 390, 768, 1024, 1440, and 1920 pixels.

Automated axe checks are included for both themes. They complement, rather than replace, manual screen-reader and assistive-technology testing. WCAG 2.2 AA is the design target, not a certification.

## Tests and screenshots

```sh
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Vitest and React Testing Library cover every category/tone, uniqueness, missing catalog combinations, malformed external responses, failure/offline/timeout fallback, storage validation and persistence, favorites/history, sharing fallbacks, selectors, theme selection, and data-clearing dialogs.

Playwright runs the production preview on desktop and mobile Chromium. It covers generating, duplicate avoidance, clipboard copying, saved-state reloads, deep links, theme persistence, history clearing, keyboard/focus handling, story navigation, the Easter egg, all target widths, reduced motion, axe checks in both themes, unavailable storage, remote timeouts, and PNG downloads. Reports and failure traces are ignored build artifacts.

Capture current product screenshots after building:

```sh
npm run preview -- --port 4388
# In a second terminal:
npx playwright screenshot --viewport-size="1440,1000" --full-page http://127.0.0.1:4388 docs/desktop.png
npx playwright screenshot --viewport-size="390,844" --full-page http://127.0.0.1:4388 docs/mobile.png
```

The tracked social artwork is first-party SVG with generated PNG output. Regenerate the PNGs/app icons with `node scripts/generate-artwork.mjs` after installing Playwright Chromium. No image service is used.

## Netlify deployment preparation

The repository includes `netlify.toml`; deployment has **not** been performed.

When you choose to deploy, configure a Netlify project using this repository:

- Build command: `npm run build`
- Publish directory: `dist`
- Node version: `22`
- Optional environment variable: `SITE_URL=https://your-real-public-origin`

`SITE_URL` must be an HTTP(S) origin without credentials, path, query, or fragment. The build validates it and emits the canonical link, absolute social-image URL, `og:url`, structured-data URL, sitemap, and sitemap entry in robots.txt. Without it, metadata has a safe root-relative image, no invented canonical/domain, and no sitemap. Set the real origin before launch so social crawlers receive an absolute image URL. Never put secrets in frontend configuration.

Sharing uses query parameters on `/`, so an SPA fallback is unnecessary. Only the actual homepage is served; arbitrary missing paths should return 404. The output includes a build-generated `_headers` file with a restrictive CSP and the exact JSON-LD script hash. External scripts, framing, objects, and forms are blocked; only the explicit optional API is allowed for external connections. No unsafe-inline or unsafe-eval is required. Additional headers disable camera, microphone and geolocation and set no-referrer and nosniff. HTTPS upgrades are appropriate for production Netlify hosting.

Hashed `/assets/*` files have immutable one-year caching; HTML revalidates. Do not apply immutable caching to the root document. The static output can also be hosted elsewhere, but equivalent security headers must be configured there.

Run `npm audit` after dependency updates. A `minimatch` override selects the patched 11.x release for the development lint toolchain; rerun lint after changing or removing this override.

## Limits and honest trade-offs

- Local generation works offline **while the already-loaded app remains open**. A first visit or reload offline is not supported; there is deliberately no service worker or offline installation guarantee.
- Favorites live in one browser/device. Private browsing, clearing site data, quotas, and disabling storage can remove or prevent persistence. There is no sync or account recovery.
- Static hosting provides a shared page-level social preview; individual excuse links do not have server-generated previews.
- The app requires JavaScript for interaction. The source HTML provides metadata and a truthful no-script explanation; it is not server-rendered.
- System font fallback may briefly appear during first font load. The two bundled Latin subsets target the English-language interface.
- Category and tone selections apply when generating the next excuse. The current card keeps its actual original labels.
- The optional external service is not required for any primary feature; content filtering is deliberately conservative but imperfect.
- Lighthouse scores and Core Web Vitals must be measured. Targets of 95+ are not claimed without audit evidence; see `docs/verification.md` for actual checks and remaining limits.

Created by [Abhishek Verma](https://axvrma.com). [View the project on GitHub](https://github.com/axvrma/excuse-generator-3000).

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright 2024-2026 [Abhishek Verma](https://axvrma.com).

You are welcome to use, change and share this code. If you redistribute it or something built from it, keep the license and the attribution in [NOTICE](NOTICE), and state what you changed. Suggested credit:

> Based on [Excuse Generator 3000](https://github.com/axvrma/excuse-generator-3000) by [Abhishek Verma](https://axvrma.com)

Bundled fonts and Lucide icons keep their own licenses, included in `public/licenses`.
