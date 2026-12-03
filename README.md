# Hub interactive design reference

A complete Next.js 16 / React 19 implementation of the included `source/design/web` reference. The original HTML source is included unchanged.

From the repository root:

```sh
bun install
# Configure design/nextjs/.env.local from its .env.example, then:
docker compose --env-file design/nextjs/.env.local -f design/nextjs/compose.yml -p hub-design-reference up -d
bun run --cwd design/nextjs db:generate
bun run --cwd design/nextjs db:deploy
bun run --cwd design/nextjs db:settings
bun run design:dev
```

Open http://localhost:4317. The gallery is `/screens`; the interactive prototype starts at `/prototype/s01`.

## Coverage

- All nine original pages: overview, components, screens, prototype, rules, tokens, landing, product tour, and try-it scenarios.
- All 17 phone screens, S01 through S17, plus D01 desktop. Every screen has a direct `/prototype/<id>` route.
- Original CSS tokens, typography, gradients, shapes, icons, text, and layouts.
- React navigation, theme, material tier, translucency, accent selection, switches, sliders, editable provider fields, and browser history.
- Six scripted scenarios, including photo search, confirmation, cancellation, background work, remote work, and plan limits. The landing hero animates the two original scenarios.
- Compact screen selector, scaled phone/desktop preview, keyboard navigation, and reduced-motion support.

Device screens and scenarios use the exact illustrative content from `source/design/web`. The public site uses Server Actions, Prisma and local PostgreSQL for waitlist email submissions and support settings. Submitting an email sends a Liquid Glass styled thank-you email through SMTP; there are no accounts or sign-in flows. Donations link to the configured external pages or display wallet addresses; the site does not process payments. No mock API server, API fixtures, iframe, screenshot UI, or runtime HTML injection is used.

## Public support settings

The owner's donation destinations are stored in `prisma/site-settings.json`. Run `bun run --cwd design/nextjs db:settings` to apply those four settings to PostgreSQL. This command is repeatable and preserves unrelated settings. The support section loads them through a Server Action and shows TON and USDT on BNB Smart Chain (BEP-20) as separate networks, with full-address copy buttons.

## Source parity

`tools/generate.py` parses the source HTML into a typed React render tree in `lib/reference.json`. Native React elements render that tree, with interactive components replacing the original scripts. It also copies the shared CSS and local Inter fonts. Source hashes allow verification without changing the reference files.

```sh
bun run --cwd design/nextjs generate
bun run --cwd design/nextjs check
bun run --cwd design/nextjs typecheck
bun run design:nextjs:build
# While the development or production server is running:
bun run --cwd design/nextjs verify
```

The route verifier checks all 27 page/screen routes, original source hashes, navigation, correct screen selection, and 404 behavior against the actual Next.js server.

## Figma status

Reference file: https://www.figma.com/design/Cu2BFigrvWIpLOgR3QGtTU

The existing Figma file contains four original phone screens in light/dark. A full-board import returned node `25:452`, but browser verification could not locate it, so it is not treated as a verified deliverable. The follow-up native Figma authoring request has the exact `screens.html`, `glass.css`, and `glass.js` attached in the chat **Create Hub screen references**. It stopped before completing because the team exhausted its daily AI credits; component authoring through MCP was also blocked by the Starter call limit. The complete Figma screen set remains outstanding.
