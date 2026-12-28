import { Doodle, type DoodleColor, type DoodleShape } from "@components/doodle";
import { PaperTear } from "@components/paper-tear";
import { SanityImage } from "@components/sanity-image";
import { Sticker } from "@components/sticker";
import { Link } from "@lib/i18n/navigation";
import type { Locale } from "@lib/i18n/routing";
import {
  getEdition,
  getSignupState,
  isDetailsVisible,
  isGpxDownloadOpen,
} from "@lib/models";
import { formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";
import {
  ArrowLeft,
  Clock,
  Euro,
  Info,
  MapPin,
  Navigation,
  Route,
} from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { type ComponentType } from "react";

import { getEventPage } from "@/sanity/lib/data";
import type {
  EventPage as EventPageData,
  EventPageSlug,
} from "@/sanity/lib/types";

import { EventSignup } from "./event-signup";
import { GpxDownloads } from "./gpx-downloads";
import { RevealCard } from "./reveal-card";

type FactIcon = NonNullable<EventPageData["facts"]>[number]["icon"];

type VariantStyle = {
  heroBg: string;
  heroIntro: string;
  heroTilt: number;
  block: string;
  eyebrow: "yellow" | "ink" | "pink" | "blue";
  ctaBanner: string;
  gpxButton: "sky" | "brand";
  heroDoodle: { shape: DoodleShape; color: DoodleColor; accent?: DoodleColor };
  scatterDoodle: { shape: DoodleShape; color: DoodleColor };
};

const VARIANTS: Record<EventPageSlug, VariantStyle> = {
  bike: {
    heroBg: "bg-blue-900",
    heroIntro: "text-blue-50",
    heroTilt: 2,
    block: "rotate-1 bg-yellow-400 text-gray-900",
    eyebrow: "yellow",
    ctaBanner: "bg-brand-500",
    gpxButton: "sky",
    heroDoodle: { shape: "coil", color: "royal-yellow" },
    scatterDoodle: { shape: "flame", color: "linear-sunset" },
  },
  run: {
    heroBg: "bg-brand-500",
    heroIntro: "text-pink-50",
    heroTilt: -2,
    block: "-rotate-2 bg-gray-900 text-yellow-400",
    eyebrow: "ink",
    ctaBanner: "bg-blue-500",
    gpxButton: "brand",
    heroDoodle: { shape: "sun-rays", color: "royal-yellow" },
    scatterDoodle: { shape: "flame", color: "linear-sunset" },
  },
};

const FACT_ICON: Record<FactIcon, ComponentType<{ className?: string }>> = {
  distance: Route,
  clock: Clock,
  location: MapPin,
  euro: Euro,
  info: Info,
};

const FACT_TONES = [
  "bg-blue-500 text-white",
  "bg-yellow-400 text-gray-900",
  "bg-pink-300 text-gray-900",
  "bg-gray-900 text-white",
];

const TRACK_TONES = ["bg-yellow-400 text-gray-900", "bg-blue-500 text-white"];
const GALLERY_TILTS = [-2, 1.5, -1, 2, -1.5, 1];

export async function generateEventMetadata(
  locale: Locale,
  page: EventPageSlug,
): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: page });
  return {
    title: t("SEO.title"),
    description: t("SEO.description"),
    openGraph: {
      title: t("SEO.openGraph.title"),
      description: t("SEO.openGraph.description"),
    },
  };
}

export async function EventPage({
  locale,
  page,
}: {
  locale: Locale;
  page: EventPageSlug;
}) {
  const event = await getEventPage(locale, page);
  if (!event) notFound();

  const t = await getTranslations({ locale, namespace: page });
  const edition = getEdition();
  const v = VARIANTS[page];
  const facts = event.facts ?? [];
  const tracks = event.tracks ?? [];
  const sections = event.sections ?? [];
  const gallery = event.gallery ?? [];
  const gpxRoutes = event.gpxRoutes ?? [];
  const detailsVisible = isDetailsVisible(event);

  return (
    <>
      <section
        className={cn(
          "relative isolate overflow-hidden",
          v.heroBg,
          "text-white",
        )}
      >
        <Doodle
          shape={v.heroDoodle.shape}
          color={v.heroDoodle.color}
          accent={v.heroDoodle.accent}
          rotate={-12}
          className="pointer-events-none absolute -top-10 -right-12 h-56 opacity-80 md:-right-16 md:h-96 lg:h-112"
        />
        <div className="container-wide relative z-10 pt-28 pb-[max(6rem,12vw)] md:pt-32">
          <Link
            href={{ pathname: "/info", hash: "activiteiten" }}
            className="font-display inline-flex items-center gap-2 text-xs font-bold tracking-wider text-white/70 uppercase transition-colors hover:text-white md:text-sm"
          >
            <ArrowLeft className="h-4 w-4" />
            {t("labels.backToInfo")}
          </Link>

          <div className="mt-8 grid items-center gap-10 md:mt-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <h1
                className={cn(
                  "font-display shadow-sticker-lg inline-block px-5 py-2 text-5xl leading-[0.9] font-bold uppercase md:px-7 md:py-3 md:text-7xl xl:text-8xl",
                  v.block,
                )}
              >
                {event.name}
              </h1>
              {detailsVisible && event.intro && (
                <p
                  className={cn(
                    "mt-12 max-w-xl text-base leading-relaxed whitespace-pre-line md:text-lg",
                    v.heroIntro,
                  )}
                >
                  {event.intro}
                </p>
              )}
            </div>

            <div className="mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none">
              <div
                className="shadow-sticker-lg relative aspect-4/3 overflow-hidden border-2 border-gray-900"
                style={{ transform: `rotate(${String(v.heroTilt)}deg)` }}
              >
                <SanityImage
                  image={event.heroImage?.url ? event.heroImage : event.photo}
                  fill
                  sizes="(max-width: 1024px) 90vw, 720px"
                  preload
                  className="object-cover"
                />
                <div
                  aria-hidden
                  className="halftone pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
                />
                <div className="absolute top-4 left-4">
                  <Sticker color={v.eyebrow} size="md" rotate={-6}>
                    {formatWeekday(edition[event.day], locale)}
                  </Sticker>
                </div>
              </div>
            </div>
          </div>
        </div>
        <PaperTear edge="bottom" tear={2} color="pink-50" />
      </section>

      <section className="relative overflow-hidden bg-pink-50">
        <Doodle
          shape={v.scatterDoodle.shape}
          color={v.scatterDoodle.color}
          rotate={14}
          className="pointer-events-none absolute top-160 -right-16 hidden h-72 opacity-90 md:block lg:h-96"
        />
        <div className="container-wide section-y relative z-10 pt-4">
          {!detailsVisible && (
            <div className="shadow-sticker-lg max-w-3xl -rotate-1 border-2 border-gray-900 bg-white p-6 md:p-10">
              <h2 className="font-display text-3xl leading-[0.95] font-bold text-gray-900 uppercase md:text-5xl">
                {t("labels.tbaTitle", { year: edition.year })}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-gray-700 md:text-lg">
                {t("labels.tbaBody", { year: edition.year })}
              </p>
            </div>
          )}

          {detailsVisible && facts.length > 0 && (
            <div>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
                {facts.map((fact, i) => {
                  const Icon = FACT_ICON[fact.icon];
                  return (
                    <RevealCard key={fact.key} index={i}>
                      <div
                        className={cn(
                          "shadow-sticker flex h-full flex-col border-2 border-gray-900 p-5 md:p-6",
                          FACT_TONES[i % FACT_TONES.length],
                        )}
                      >
                        <Icon className="h-7 w-7 md:h-8 md:w-8" />
                        <p className="font-display mt-4 text-xs font-bold tracking-wider uppercase opacity-80 md:text-sm">
                          {fact.label}
                        </p>
                        <p className="font-display mt-1 text-xl leading-[0.95] font-bold md:text-2xl xl:text-3xl">
                          {fact.value}
                        </p>
                      </div>
                    </RevealCard>
                  );
                })}
              </div>
            </div>
          )}

          {detailsVisible && tracks.length > 0 && (
            <div className="mt-16 md:mt-24">
              <Sticker color="brand" size="sm" rotate={2}>
                {t("labels.tracks")}
              </Sticker>
              <div className="mt-8 grid gap-6 md:mt-10 md:grid-cols-2 md:gap-8">
                {tracks.map((track, i) => (
                  <RevealCard key={track.key} index={i}>
                    <article
                      className={cn(
                        "shadow-sticker-lg flex h-full flex-col border-2 border-gray-900 p-6 md:p-8",
                        TRACK_TONES[i % TRACK_TONES.length],
                      )}
                    >
                      {(track.distance || track.wayfinding) && (
                        <div className="flex flex-wrap items-center gap-2 self-start">
                          {track.distance && (
                            <span className="font-display shadow-sticker-sm inline-block -rotate-2 border-2 border-gray-900 bg-pink-50 px-3 py-1 text-sm font-bold tracking-wide text-gray-900 uppercase md:text-base">
                              {track.distance}
                            </span>
                          )}
                          {track.wayfinding && (
                            <span className="font-display shadow-sticker-sm inline-flex rotate-2 items-center gap-1.5 border-2 border-gray-900 bg-gray-900 px-3 py-1 text-sm font-bold tracking-wide text-white uppercase md:text-base">
                              <Navigation className="h-3.5 w-3.5" />
                              {track.wayfinding}
                            </span>
                          )}
                        </div>
                      )}
                      <h3 className="font-display mt-5 text-3xl leading-[0.95] font-bold uppercase md:text-5xl">
                        {track.name}
                      </h3>
                      {track.body && (
                        <p className="mt-4 text-sm leading-relaxed whitespace-pre-line md:text-base">
                          {track.body}
                        </p>
                      )}
                    </article>
                  </RevealCard>
                ))}
              </div>
            </div>
          )}

          {detailsVisible && gpxRoutes.length > 0 && (
            <GpxDownloads
              page={page}
              routes={gpxRoutes}
              visibleFrom={event.gpxVisibleFrom}
              visibleUntil={event.gpxVisibleUntil}
              initialVisible={isGpxDownloadOpen(
                event.gpxVisibleFrom,
                event.gpxVisibleUntil,
              )}
              buttonVariant={v.gpxButton}
              labels={{
                heading: t("downloads.heading"),
                hint: t("downloads.hint"),
                download: t("downloads.download"),
                downloading: t("downloads.downloading"),
                retry: t("downloads.retry"),
                done: t("downloads.done"),
                error: t("downloads.error"),
                openStrava: t("downloads.openStrava"),
              }}
            />
          )}

          {detailsVisible && (sections.length > 0 || event.practicalNote) && (
            <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-2 md:gap-12">
              {sections.map((section) => (
                <div key={section.key} className="max-w-prose">
                  <h2 className="font-display text-2xl leading-[0.95] font-bold text-gray-900 uppercase md:text-3xl">
                    {section.title}
                  </h2>
                  {section.body && (
                    <p className="mt-4 text-base leading-relaxed whitespace-pre-line text-gray-700 md:text-lg">
                      {section.body}
                    </p>
                  )}
                </div>
              ))}
              {event.practicalNote && (
                <div className="shadow-sticker self-start border-2 border-gray-900 bg-white p-6 md:p-8">
                  <Sticker color="yellow" size="xs" rotate={-2}>
                    {t("labels.practical")}
                  </Sticker>
                  <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-gray-800 md:text-base">
                    {event.practicalNote}
                  </p>
                </div>
              )}
            </div>
          )}

          {getSignupState(event) !== "none" && (
            <div className="mt-16 md:mt-24">
              <div
                className={cn(
                  "shadow-sticker-lg relative isolate overflow-hidden border-2 border-gray-900 px-6 py-10 text-white md:px-12 md:py-14",
                  v.ctaBanner,
                )}
              >
                <Doodle
                  shape={v.heroDoodle.shape}
                  color="royal-yellow"
                  rotate={-18}
                  className="pointer-events-none absolute -right-10 -bottom-12 h-44 opacity-30 md:-right-6 md:h-64"
                />
                <div className="relative z-10 flex flex-col items-start gap-7 md:flex-row md:items-center md:justify-between md:gap-10">
                  <div className="max-w-xl">
                    <h2 className="font-display text-3xl leading-[0.95] font-bold text-yellow-300 uppercase md:text-5xl">
                      {t("labels.signupTitle")}
                    </h2>
                    <p className="mt-3 text-base text-white/85 md:text-lg">
                      {t("labels.signupBody")}
                    </p>
                  </div>
                  <EventSignup
                    event={event}
                    locale={locale}
                    variant="accent"
                    size="2xl"
                    className="w-full shrink-0 md:w-auto"
                  />
                </div>
              </div>
            </div>
          )}

          {gallery.length > 0 && (
            <div className="mt-16 md:mt-24">
              <Sticker color="blue" size="sm" rotate={-2}>
                {t("labels.gallery")}
              </Sticker>
              <div className="mt-8 grid grid-cols-1 gap-4 md:mt-10 md:grid-cols-3 md:gap-6">
                {gallery.map((photo, i) => (
                  <RevealCard key={photo.key} index={i}>
                    <figure
                      className="shadow-sticker border-2 border-gray-900 bg-white p-2 md:p-3"
                      style={{
                        transform: `rotate(${String(GALLERY_TILTS[i % GALLERY_TILTS.length])}deg)`,
                      }}
                    >
                      <div className="relative aspect-4/3 overflow-hidden border-2 border-gray-900">
                        <SanityImage
                          image={photo}
                          fill
                          sizes="(max-width: 768px) 50vw, 30vw"
                          className="object-cover"
                        />
                        <div
                          aria-hidden
                          className="halftone pointer-events-none absolute inset-0 opacity-30 mix-blend-multiply"
                        />
                      </div>
                    </figure>
                  </RevealCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
