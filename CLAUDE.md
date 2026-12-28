@AGENTS.md

# CLAUDE.md

Next.js 16 (App Router, Turbopack) site for the Belgian summer festival _Zomaar Zomert_. Tailwind v4 + shadcn/ui (`new-york` on the `base-ui` registry). Visual language lives in [Design.md](Design.md); the [home page](<app/(site)/[locale]/page.tsx>) is the reference implementation.

## Commands

Yarn 4 (Berry), Node >= 26.

- `yarn dev` / `yarn build` / `yarn start`
- `yarn lint` — eslint, type-checked rules
- `yarn format` — prettier
- `yarn typegen` — Sanity types, after changing a schema or query (needs `.env.local` in the shell)
- `yarn tsc --noEmit` — runs on staged files via husky pre-commit

No tests.

## Architecture

**Routing.** All site routes live under [app/(site)/[locale]/](<app/(site)/[locale]/>); the Sanity Studio is at [app/(studio)/studio/](<app/(studio)/studio/>). There is no `app/layout.tsx`. The locale layout renders `<html>`/`<body>`, validates the locale (`notFound()` on miss), and mounts the shell from [components/layout.tsx](components/layout.tsx) (navbar, main, footer, cookie banner).

**Server/client split.** `page.tsx` is always a server component: `await params`, fetch data, `getTranslations` for metadata, then render a `'use client'` component from `_components/` for anything interactive. `<Doodle>` and `<PaperTear>` are `server-only` (their inlined SVG data would bloat the client bundle). To use them inside a client tree, render them in `page.tsx` and pass them down as `children` or a ReactNode prop. Component file names are kebab-case.

**Content.** Everything editable lives in Sanity: `artist`, `event` (bike, run, paella, petanque, quiz), `partner`, `menuItem`, `historyEntry` and `infoBlock`, plus three singletons: `homePage`, `wintertEdition` and `siteSettings` (contact and socials only). Schemas in [sanity/schemaTypes/](sanity/schemaTypes/), built from the shared fields in [fields.ts](sanity/schemaTypes/fields.ts); the Studio is in Dutch, so labels and help texts are too. GROQ lives in [sanity/lib/queries.ts](sanity/lib/queries.ts). Pages never fetch themselves: they call the functions in [sanity/lib/data.ts](sanity/lib/data.ts), which set the cache tags. After changing a schema or query, run `yarn typegen` and commit the result; the names pages use are in [sanity/lib/types.ts](sanity/lib/types.ts). A new document type also has to be added to the webhook filter in sanity.io/manage. Render photos with `<SanityImage>`, which applies the editor's crop and hotspot. Localized fields use `sanity-plugin-internationalized-array` (v5 shape, `language` key) and are flattened to the active locale in GROQ, so components receive plain strings. Artist visibility is enforced in the query (`showFrom <= now()`), never client-side.

**Dates and gates.** [lib/models.ts](lib/models.ts) is the single source of truth for festival dates (`getEdition()`) and feature gates (`isDetailsVisible`, `getSignupState`, `isRecapWindow`, `isGpxDownloadOpen`). An edition starts the Monday after the previous festival. Dates editors fill in per edition (reveal, signup, "volzet") only count from then on, so last year's values switch themselves off. Call `getEdition()` while rendering on the server and pass it to client components as a prop, never at module level: the server is a long-running container.

**Contact.** Both contact forms post to [app/api/contact/route.ts](app/api/contact/route.ts) (Turnstile, then a notification to us and a confirmation to the visitor through Resend, in [lib/contact-email.tsx](lib/contact-email.tsx)). Client code is in [lib/contact-form.ts](lib/contact-form.ts) and [components/turnstile-challenge.tsx](components/turnstile-challenge.tsx).

**Emails.** React Email 6 templates in [emails/](emails/), themed per brand in [emails/brands.ts](emails/brands.ts); preview with `yarn email:dev`. Everything imports from `react-email`, which must stay on the same version as `@react-email/ui`. Email clients don't do SVG, WebP or CSS variables, so art is PNG in [public/assets/email/](public/assets/email/) and colours are hex. Texts live in `locales/*/emails.json`, which stays out of `NAMESPACES` because those messages reach every page.

**Hosting.** Self-hosted with Dokploy behind Cloudflare, from the [Dockerfile](Dockerfile) (`output: "standalone"`, one replica). See the README.

**i18n.** next-intl 4, localized pathnames, `localePrefix: 'never'`, default `nl`. Routing in [lib/i18n/routing.ts](lib/i18n/routing.ts), negotiation in [proxy.ts](proxy.ts). The active locale is the `[locale]` root param (`next/root-params`), read in [lib/i18n/request.ts](lib/i18n/request.ts); every root layout needs its own path segment, or Next stops generating the types for it. Always import `Link`, `redirect`, `useRouter`, `usePathname`, `getPathname` from `@lib/i18n/navigation`, never from `next/link` or `next/navigation`. Messages are per-namespace JSON in [locales/{nl,fr,en}/](locales/); a new namespace needs all three files plus an entry in the `NAMESPACES` array in [lib/i18n/request.ts](lib/i18n/request.ts). Rich strings use `t.rich` with named tags; write `<br></br>`, not `<br/>`. Never hardcode user-facing strings.

**Zomaar Wintert.** The winter edition lives in [app/(wintert)/[locale]/wintert/](<app/(wintert)/[locale]/wintert/>) with its own root layout. [proxy.ts](proxy.ts) rewrites `wintert.*` hosts to `/wintert` and redirects `/wintert` on the summer production domain to `WINTERT_URL`; host checks and URLs are in [lib/sites.ts](lib/sites.ts). Locally, use `/wintert` or `wintert.localhost:3000`. Branding is scoped with `data-brand="wintert"` (tokens in [styles/wintert.css](styles/wintert.css), components in [components/wintert/](components/wintert/)), so it also works on one section of a summer page. Read [Design.wintert.md](Design.wintert.md) before any winter design work.

**Metadata.** Every page exports `generateMetadata` using `getTranslations({ locale, namespace })`. [app/sitemap.ts](app/sitemap.ts) reads `routing.pathnames` directly (no request context there).

**Aliases.** `@/*`, `@components/*`, `@lib/*`, `@public/*`. No barrel files.

## Conventions

- **Styling:** Tailwind v4 only. Tokens in the `@theme` block of [app/globals.css](app/globals.css). Compose classes with `cn()` from `@lib/utils` (`classnames` is not a dep). Light theme only.
- **Motion:** `motion/react` only (not `framer-motion`, never gsap). Honor `useReducedMotion()` for every new effect.
- **Lint:** `no-explicit-any` is an error; imports are auto-sorted; unused `eslint-disable` directives fail. Existing `react-hooks/purity` disables cover hydration-only randomness. Don't `setState` inside `useEffect` to sync state; derive it instead.
- **Comments:** only for a non-obvious WHY, one or two lines. Don't narrate Tailwind, hooks, animations, or section layout, and don't add section-divider banners. If deleting the comment makes nothing harder to read, don't write it.
- **Copy:** read [.claude/product-marketing.md](.claude/product-marketing.md) before touching copy. Punchy, no em-dashes in user-facing text, at most one Brussels wink per block.
