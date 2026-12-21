# Landing Lab 01 — Morrow

A landing page for **Morrow**, a fictional AI planning tool for small teams: paste messy notes, get a ranked plan for tomorrow with a reason for every pick.

Week 01 of **Landing Lab**, a weekly series by Dev Rome Solutions where one original landing page is designed and built from scratch.

**Live:** _coming soon (Vercel)_

## Highlights

- **The Sort**: a scroll-driven animation where note scraps sort themselves into a plan, built with native CSS (`animation-timeline: view()`), no JavaScript animation library.
- Warm editorial design system: Newsreader, Geist and Geist Mono variable fonts, with every text colour pair checked against WCAG AA.
- Accessibility and performance gates in CI: axe, Playwright in Chromium, Firefox and WebKit, and Lighthouse 95+ in all four categories.
- Respects `prefers-reduced-motion`: every animation has a finished, static state.

## Stack

| Area       | Tool                                                              |
| ---------- | ----------------------------------------------------------------- |
| Framework  | [Astro](https://astro.build) 7 (static output)                    |
| Styling    | Plain CSS with custom properties (design tokens)                  |
| Linting    | ESLint (with `eslint-plugin-astro` and jsx-a11y rules), Stylelint |
| Formatting | Prettier with `prettier-plugin-astro`                             |
| Testing    | Playwright, `@axe-core/playwright`                                |
| Auditing   | Lighthouse CI                                                     |
| Hosting    | Vercel                                                            |

## Getting started

Requires Node.js 26 (see `.nvmrc`). On Apple Silicon, use an arm64 build of Node: Lighthouse refuses to run under Rosetta.

```bash
nvm use
npm ci
npx playwright install chromium firefox webkit
npm run dev
```

The dev server runs at http://localhost:4321.

## Scripts

| Script                 | What it does                                              |
| ---------------------- | --------------------------------------------------------- |
| `npm run dev`          | Start the dev server                                      |
| `npm run build`        | Type-check, then build to `dist/`                         |
| `npm run preview`      | Serve the production build                                |
| `npm run check`        | Astro and TypeScript diagnostics                          |
| `npm run lint`         | ESLint and Stylelint                                      |
| `npm run format`       | Format all files with Prettier                            |
| `npm run format:check` | Check formatting without writing                          |
| `npm test`             | Playwright and axe tests in Chromium, Firefox and WebKit  |
| `npm run lhci`         | Lighthouse CI against `dist/` (run `npm run build` first) |

## Workflow

- `main` is always deployable.
- One branch per section or feature: `chore/setup`, `feat/hero`, `feat/the-sort`, …
- [Conventional Commits](https://www.conventionalcommits.org): `feat:`, `fix:`, `chore:`, `refactor:`, `test:`, `docs:`.
- Every pull request runs lint, format, type check, tests and Lighthouse CI.

## Credits

The design is original. These Dribbble shots were the starting references:

- [Optivize AI — AI SaaS Landing Page](https://dribbble.com/shots/26478630-AI-SaaS-Landing-Page-for-Automation-Platform-Saas-Website) by Jabel for Trexa Lab
- [Sooth — AI Forecasting SaaS Landing Page](https://dribbble.com/shots/27912822-Sooth-AI-Forecasting-SaaS-Landing-Page) by Design Monks
- [SaaS Landing Page Design](https://dribbble.com/shots/26217110-Saas-Landing-Page-Design) by Fahema Yesmin

Fonts: [Newsreader](https://fonts.google.com/specimen/Newsreader), [Geist and Geist Mono](https://vercel.com/font), all under the SIL Open Font License.

## License

Code is released under the [MIT License](LICENSE). Morrow is a fictional brand; names, quotes and figures on the page are placeholders.
