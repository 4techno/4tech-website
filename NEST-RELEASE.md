# 4TECH engineering homepage

This release replaces the homepage with the requested dark engineering design: crimson atmosphere, a floating navigation island, 20px corner buttons, word reveals, a five-card learning deck, methodology, a stacked console preview, selected projects, resources and contact.

## Source map

- `app/page.tsx` and `components/nestjs/nest-home.tsx`: server-rendered page composition.
- `practice-hero.tsx`, `methodology.tsx`, `practice-index.tsx`: server-rendered content.
- `learning-deck.tsx`: responsive course selection and mobile scroll snapping.
- `nest-tools.tsx`: native pinned tool sequence, validated user-file previews, same-tab workspace handoff and pointer badge. Observe reads CSV, Devtools reads system JSON, and Deploy reads release records. No generated traffic or CPU data is shown.
- `scroll-words.tsx`: progressive word reveals with readable server-rendered content and reduced-motion support.
- `nest-nav.tsx` and `nest-footer.tsx`: shared navigation, accessible mobile dialog and footer.
- `brand.tsx` and `reactive-surface.tsx`: red angular 4TECH mark and pointer-reactive crimson lighting.
- `engineering-sections.tsx`: scroll-filled statement, accessible code tabs, copy cursor and terminal footer.
- `components/workbench/`: working CSV analysis, system graph validation and release handover tools. See `WORKBENCH-BACKEND.md` for account storage and activation.
- CSS modules isolate the new design. Legacy secondary-page selectors explicitly exclude `.nest-home`.

Existing project, team, portfolio, resume, customer and founder routes remain available. No founder portrait or fabricated testimonial appears on the homepage. Owner authorization continues to require the verified founder identity and server-issued owner claim.

## Content and service boundaries

The course lesson counts and durations are proposed planning targets, not a released course library. Homepage tool previews stay empty until the user imports data or validates a workspace record; explicitly selected examples retain their example label. Engineering configurations are illustrative and compliance is not claimed without verification. Project photographs are labelled representative.

The compact footer shows project contact actions when no newsletter provider is configured. See `NEWSLETTER-DEPLOYMENT.md`. A Pages ZIP deploys static files; it does not deploy the unconfigured newsletter function or change Firebase access rules.

## Validation

- `npm run typecheck`: passed.
- `npm test`: 78 tests passed, including owner gate, privacy, enquiry, workbench contracts and newsletter failure behaviour.
- `npm run build:pages`: passed, 46 generated static entries.
- Public export audit: 299 text assets checked.
- Firebase emulator: 238 security assertions passed. This is local rules verification, not proof that the rules are deployed to production.
- Live release checker: 37 listed public/account routes passed, 15 project photographs accessible, no broken internal links, valid resume PDF and 1200x630 sharing image, unknown route returned 404. All 11 retired project paths return their expected 301 redirects.
- Browser checks: desktop at 1440px; phones at 390px and 320px; no document horizontal overflow. Course selection, mobile navigation, console tabs, keyboard tab navigation, reporting windows and modal Escape dismissal verified. Exported page hydration verified separately from the development server.

## Run and publish

Use `npm run dev -- --port 4300` and open `http://localhost:4300`. Use localhost for local Firebase authentication. Run `npm run build:pages` to create `.next-pages/`. The contents of that folder are the deployment artifact; never upload `.env.local`, source dependencies or private owner documents. Follow `DEPLOYMENT.md` for the existing Cloudflare Pages project.

## Published release: 12 October 2026

- Production: https://4tech-9cy.pages.dev/
- Immutable deployment: https://52ff8542.4tech-9cy.pages.dev/
- Cloudflare Pages project: `4tech`, production branch: `main`.
- Published from `work/4tech-smooth-release-2026-10-12-r2`, an isolated copy of `.next-pages/` with 355 upload assets plus `_headers` and `_redirects` (357 files total). No unconfigured newsletter function was uploaded.
- Confirmed the new homepage and tool links in a production browser after the upload.
- Tool cloud storage activation remains pending an authorized Firebase CLI sign-in and production rules deployment. The production Observe page reports denied cloud access rather than claiming a save. Local editing, validation and export work independently. Newsletter signup is replaced with working project-contact links until a delivery provider is configured.

## Motion and workspace follow-up

- Replaced pointer-driven gradient repaints with damped transforms of prepainted lighting. Motion responds to touch and phone scrolling; loops stop while settled, offscreen or hidden. Reduced-motion users receive a static presentation.
- Corrected legacy body overflow that prevented sticky scrolling. The instrument statement finishes its word reveal before release, followed by a native pinned Observe / Devtools / Deploy sequence with skip links and keyboard tabs.
- Removed the floating pet from the root layout. Idea Studio now includes an integrated project-aware assistant, supported engineering calculations, answer copying and brief handoff. It clearly shows local reference mode until a protected cloud assistant endpoint is configured.
- Removed the duplicate text numeral from the brand and consolidated footer navigation and social links.
- Tab storage validates every restored record. File imports remain local; account persistence still requires production workbench rules activation.
- Production browser checks confirmed Observe values 1, 2, 3 produce mean 2 and RMS 2.16025, with the same validated trace restored on the homepage. Temporary QA data was cleared afterwards. Idea Studio computed 159155 Hz for 10 uH and 100 nF and handed the calculation and assumptions to the planning brief.
- Mobile footer checked at 390px and 320px, including wrapped tools links. Corrected a legacy light-theme social-icon rule to preserve readable contrast in the dark footer.
