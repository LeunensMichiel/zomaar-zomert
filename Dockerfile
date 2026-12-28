# syntax=docker/dockerfile:1

ARG NODE_IMAGE=node:26.15.1-alpine3.25

FROM ${NODE_IMAGE} AS base
# Node no longer ships Corepack since v25.
RUN npm install -g corepack@0.37.0 && corepack enable
WORKDIR /app

FROM base AS deps
COPY package.json yarn.lock .yarnrc.yml ./
RUN --mount=type=cache,target=/root/.yarn/berry/cache \
    HUSKY=0 yarn install --immutable

FROM base AS build
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ARG NEXT_PUBLIC_SANITY_PROJECT_ID
ARG NEXT_PUBLIC_SANITY_DATASET
ARG NEXT_PUBLIC_MAPBOX_TOKEN
ARG NEXT_PUBLIC_GA_MEASUREMENT_ID
ARG NEXT_PUBLIC_TURNSTILE_SITE_KEY
ARG NEXT_PUBLIC_ZZ_FESTIVAL_YEAR
ENV NEXT_TELEMETRY_DISABLED=1

# The secret lives only for this RUN, never in a layer.
RUN --mount=type=secret,id=SANITY_API_READ_TOKEN,env=SANITY_API_READ_TOKEN \
    yarn build

FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    HOSTNAME=0.0.0.0 \
    PORT=3000

COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# Next writes refreshed Sanity data here.
RUN mkdir -p .next/cache && chown node:node .next/cache

USER node
EXPOSE 3000
# 127.0.0.1, not localhost: Alpine resolves localhost to IPv6 first. Dokploy's own health check (README) takes precedence.
HEALTHCHECK --interval=30s --timeout=10s --start-period=30s --retries=3 \
    CMD wget -qO- http://127.0.0.1:3000/api/health || exit 1
CMD ["node", "server.js"]
