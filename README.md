# zomaar-zomert

Next.js 16 (App Router, Turbopack) website for the Belgian summer festival _Zomaar Zomert_.

Built with **React 19**, **Tailwind v4**, **shadcn/ui** on the `base-ui` registry, **next-intl 4**, and **motion**. See [CLAUDE.md](CLAUDE.md) for architecture details.

## Requirements

- Node `>=26` (Ideally use nvm when on mac)
- Yarn `4.19.0` (Berry)

## Getting started

```zsh
# install corepack if not yet done to download yarn 4 (Node 26 no longer ships it)
npm install -g corepack
corepack enable
```

```zsh
yarn         # install
yarn dev     # dev server
yarn build   # production build
yarn start   # serve the build
```

## Quality

```zsh
yarn lint           # eslint (flat config)
yarn format         # prettier
yarn tsc --noEmit   # type-check (also runs on staged files via Husky)
```

## Festival edition

[lib/models.ts](lib/models.ts) works out the edition from today's date: `getEdition()` returns the year and the festival days, and rolls over the day after the last Sunday of July. Call it while rendering, never at module level: the server keeps running for months, so a stored value goes stale. Set `NEXT_PUBLIC_ZZ_FESTIVAL_YEAR` to pin a year.

Artists, side events, partners, menu, practical details, the home page and Zomaar Wintert are managed in Sanity (Studio at `/studio`, schemas in [sanity/schemaTypes/](sanity/schemaTypes/)). After changing a schema or query, run `set -a; . ./.env.local; set +a; yarn typegen` and commit the generated types.

## Contact forms

Both contact forms post to [app/api/contact/route.ts](app/api/contact/route.ts), which checks the fields, a honeypot and Cloudflare Turnstile, then emails the message through Resend with the visitor as Reply-To. Messages aren't stored anywhere else.

The visitor then gets a confirmation in the language and brand of the site they were on. It never repeats what was typed in the form, so nobody can use it to send text to a stranger. Limits, in [lib/confirmation-limit.ts](lib/confirmation-limit.ts): one per address per hour and 40 a day, because Resend's free plan stops at 100 emails a day. Replies go to the contact email in Sanity's site settings.

The emails are React Email templates in [emails/](emails/), with their text in `locales/*/emails.json`. `yarn email:dev` previews them on http://localhost:3001 without sending anything. Never rename or remove a file in [public/assets/email/](public/assets/email/): emails that were already sent still load it.

Without `RESEND_API_KEY`, `yarn dev` prints the emails in the terminal. In production a missing setting is an error in the log, and the visitor sees that sending failed.

## Deployment

The site runs in one container, built from the [Dockerfile](Dockerfile) by Dokploy on the same server as leunes.studio, behind Cloudflare. Summer and winter are the same app: [proxy.ts](proxy.ts) picks the site by hostname.

A push to the deploy branch builds a new image, starts it beside the old one and switches once `/api/health` answers. If it never does, Dokploy keeps the old one.

Content needs no deploy: Sanity's webhook calls `/api/revalidate/tag`, and every page also refreshes hourly. The webhook's filter in sanity.io/manage lists the document types by name, so add new ones there. Run a single replica, because each container keeps its own page cache.

### Environment variables

[.env.example](.env.example) explains each one. In Dokploy they go in three places:

| Where           | Variables                                                                                                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Runtime         | `NODE_OPTIONS=--max-old-space-size=640`, `SANITY_API_READ_TOKEN`, `SANITY_REVALIDATE_SECRET`, `RESEND_API_KEY`, `CONTACT_EMAIL_FROM`, `CONTACT_EMAIL_TO`, `TURNSTILE_SECRET_KEY` |
| Build arguments | Every `NEXT_PUBLIC_*` variable                                                                                                                                                   |
| Build secrets   | `SANITY_API_READ_TOKEN`                                                                                                                                                          |

`NEXT_PUBLIC_*` values are baked in at build time: after changing one, redeploy. A new one also needs an `ARG` in the Dockerfile.

### Running the image locally

```zsh
set -a; . ./.env.local; set +a
docker build -t zomaar-zomert \
  --secret id=SANITY_API_READ_TOKEN \
  --build-arg NEXT_PUBLIC_SANITY_PROJECT_ID \
  --build-arg NEXT_PUBLIC_SANITY_DATASET \
  --build-arg NEXT_PUBLIC_MAPBOX_TOKEN .
docker run --rm -p 3000:3000 --env-file .env.local zomaar-zomert
```

### Rolling back

`git revert` the commit and push. A deploy that never gets healthy rolls back on its own.

### Updating

Run `yarn npm audit` regularly and before every festival: nobody patches Next.js for us. With `--recursive` it also lists the Sanity tooling, which never reaches the container. The Node version is pinned in the [Dockerfile](Dockerfile) (`NODE_IMAGE`) and in [.nvmrc](.nvmrc).
