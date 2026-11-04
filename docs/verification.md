# Verification — 4 November 2026

All results below were actually run against this checkout. Nothing was pushed or deployed.

| Gate                     | Observed result                                                                                                                                         |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TypeScript               | `npm run typecheck` passed                                                                                                                              |
| ESLint                   | `npm run lint` passed                                                                                                                                   |
| Unit/component tests     | 74 passed across 3 files                                                                                                                                |
| Production build         | `npm run build` passed; static output in `dist/`                                                                                                        |
| End-to-end tests         | 12 passed: 6 scenarios each on desktop and mobile Chromium                                                                                              |
| Accessibility automation | axe WCAG 2 A/AA, 2.1 AA, 2.2 AA checks returned zero violations at 390px and 1440px in both themes                                                      |
| Responsive overflow      | No horizontal overflow at 360, 390, 768, 1024, 1440, or 1920px after fonts loaded                                                                       |
| Dependency audit         | `npm audit`: zero vulnerabilities                                                                                                                       |
| Metadata configuration   | Default and a separate test-origin build validated canonical/sitemap behavior, absolute configured social images, JSON-LD parsing, and exact CSP hashes |
| Production CSP behavior  | Browser test applied the emitted policy (excluding HTTPS upgrading on localhost) and exercised loading, generation, and persistence without CSP errors  |
| Offline behavior         | Already-loaded app generated and saved while browser networking was disabled                                                                            |

Tests ran with Node 22.23.2, Playwright 1.64.1, Vitest 5.1.0, TypeScript 6.0.3, and Vite 8.3.5. The host’s default Node 18 is below this project’s supported version, so verification used an isolated Node 22 runtime via npm exec.

## Lighthouse

Lighthouse **12.8.2**, mobile configuration, local production preview at `http://127.0.0.1:4388/`, simulated mobile throttling:

| Category       | Measured score |
| -------------- | -------------- |
| Performance    | 98             |
| Accessibility  | 100            |
| Best Practices | 100            |
| SEO            | 100            |

Observed lab metrics: FCP **1.8s**, LCP **2.0s**, total blocking time **0ms**, CLS **0.01**, speed index **1.8s**. These are one local lab run, not field Core Web Vitals, a hosted production audit, or a guarantee of future results. The earlier run measured 99/100/96/100; the final run followed the accessible brand-name fix and mobile text-size improvements.

The full final audit is retained as [`lighthouse-mobile.report.html`](lighthouse-mobile.report.html) and [`lighthouse-mobile.report.json`](lighthouse-mobile.report.json). The preview server does not apply Netlify `_headers`; that policy was checked separately by the browser test. Real deployment headers still need a post-deployment check.

## Visual review

Full-page screenshots were captured and visually reviewed:

- [Desktop light, 1440px](desktop.png)
- [Mobile light, 390px](mobile.png)
- [Desktop dark, 1440px](dark.png)

Regenerate with a preview server running on port 4388:

```sh
node scripts/capture-screenshots.mjs
```

An optional first argument selects another preview URL. This script and `scripts/generate-artwork.mjs` need Playwright Chromium installed.

## Practical limits

- Automated browser runs cover Chromium desktop and mobile emulation. Safari, Firefox, physical devices, manual screen-reader operation, and OS-native share sheets have not been tested here.
- Native Web Share success/cancellation/failure paths are unit-tested; clipboard and PNG download behavior are also tested in Chromium.
- No service worker: initial visits/reloads still need networking. Generation itself works locally once loaded.
- Social previews are page-level because hosting is static. Individual shared excuses have stable links but no dynamically rendered Open Graph images.
- Set the actual `SITE_URL` on Netlify before launch. No production domain has been invented or configured.
- The legacy service is optional and its content/availability cannot be guaranteed. Its validation and timeout/fallback behavior are covered by tests.
- There has been no deployed-site audit or live Netlify validation, because publishing was outside the authorized scope.
