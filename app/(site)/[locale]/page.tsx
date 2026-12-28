import { Doodle } from "@components/doodle";
import { GrainOverlay } from "@components/grain-overlay";
import { HotGradient } from "@components/hot-gradient";
import { Triangle } from "@components/icons/triangle";
import { PaperTear } from "@components/paper-tear";
import { PartnerLink, PartnerLogo } from "@components/partner-logo";
import { SanityImage } from "@components/sanity-image";
import { Sticker } from "@components/sticker";
import { Button } from "@components/ui/button";
import { Logo } from "@components/ui/logo";
import { Link } from "@lib/i18n/navigation";
import { type Locale, routing } from "@lib/i18n/routing";
import { FESTIVAL_DAYS, getEdition } from "@lib/models";
import { cn } from "@lib/utils";
import { isWintertUpcoming } from "@lib/wintert";
import { getYoutubeId } from "@lib/youtube";
import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";

import {
  getEvents,
  getFeaturedPartners,
  getHeadliners,
  getHomePage,
  getRecap,
  getWintert,
} from "@/sanity/lib/data";
import { resolveImage } from "@/sanity/lib/image";

import { ConsentVideo } from "./_components/consent-video";
import { CountdownHero } from "./_components/countdown-hero";
import { DayMiniCard } from "./_components/day-mini-card";
import { EventCard } from "./_components/event-card";
import { HeadlinerCard } from "./_components/headliner-card";
import { PhotoMarquees } from "./_components/photo-marquees";
import { RecapGallery } from "./_components/recap-gallery";
import { RevealCard } from "./_components/reveal-card";
import { TickerStrip } from "./_components/ticker-strip";
import { WintertPromo } from "./_components/wintert-promo";

type Props = { params: Promise<{ locale: Locale }> };

export const revalidate = 3600;

const headlinerTones = ["blue", "yellow", "pink"] as const;
const headlinerTilts = [-1.5, 1.2, -0.8];
const pageEventTones = ["night", "red"] as const;
const eventTones = ["yellow", "blue"] as const;
const numberStyles = [
  { tone: "bg-yellow-400 text-gray-900", tilt: -2 },
  { tone: "bg-pink-50 text-gray-900", tilt: 2 },
  { tone: "bg-blue-500 text-white", tilt: -1 },
  { tone: "bg-pink-300 text-gray-900", tilt: 1.5 },
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const tHome = await getTranslations({ locale, namespace: "home" });
  return {
    title: { absolute: tHome("SEO.title") },
    description: tHome("SEO.description"),
  };
}

export default async function Home({ params }: Props) {
  const { locale } = await params;
  // Bots asking for /wp-login.php and the like end up here: the layout's 404 doesn't stop this page from rendering.
  if (!hasLocale(routing.locales, locale)) notFound();
  const edition = getEdition();

  const tHome = await getTranslations({ locale, namespace: "home" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const [home, wintert, headliners, events, partners] = await Promise.all([
    getHomePage(locale),
    getWintert(locale),
    getHeadliners(edition),
    getEvents(locale),
    getFeaturedPartners(),
  ]);
  const recap = await getRecap(home);
  const showWintert = isWintertUpcoming(wintert) && !!wintert.showOnHome;

  const pageEvents = events.filter((event) => event.detailPage);
  const homeEvents = events.filter(
    (event) => !event.detailPage && event.showOnHome,
  );
  const aftermovieId = home?.aftermovieUrl && getYoutubeId(home.aftermovieUrl);
  const heroPoster = home?.heroPoster && resolveImage(home.heroPoster);

  return (
    <>
      <section className="relative isolate flex min-h-svh w-full flex-col overflow-hidden bg-blue-900 text-white">
        <video
          playsInline
          autoPlay
          muted
          loop
          preload="auto"
          poster={heroPoster?.src ?? "/assets/landing.webp"}
          className="absolute inset-0 -z-20 h-full w-full object-cover"
        >
          <source
            src={home?.heroVideo ?? "/assets/landing.mp4"}
            type="video/mp4"
          />
        </video>
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <HotGradient className="opacity-50" />
          <div className="bg-brand-500 animate-hero-blob-a absolute -bottom-1/4 -left-1/5 h-[75vh] w-[75vh] rounded-full mix-blend-screen blur-2xl md:h-[100vh] md:w-[100vh] md:blur-3xl" />
          <div className="animate-hero-blob-b absolute -top-1/4 -right-1/5 h-[60vh] w-[60vh] rounded-full bg-pink-400 mix-blend-screen blur-2xl md:h-[85vh] md:w-[85vh] md:blur-3xl" />
          <div className="animate-hero-blob-c absolute -right-1/4 -bottom-1/5 h-[50vh] w-[50vh] rounded-full bg-yellow-400 mix-blend-screen blur-2xl md:top-1/4 md:right-auto md:bottom-auto md:-left-1/5 md:h-[70vh] md:w-[70vh] md:blur-3xl" />
          <div className="absolute top-1/2 left-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2">
            <div className="animate-hero-star-drift h-full w-full">
              <div className="animate-doodle-spin-slow h-full w-full opacity-50 mix-blend-overlay blur-lg md:blur-xl">
                <Doodle
                  shape="star-burst"
                  color="dimmed-led"
                  className="h-full w-full"
                />
              </div>
            </div>
          </div>
          <GrainOverlay />
        </div>

        <div className="container-wide relative flex flex-1 flex-col items-center justify-center pt-24 pb-12 md:pt-28 md:pb-16">
          <div className="relative z-30 flex flex-col items-center text-center">
            <Logo
              variant="full"
              className="w-full max-w-72 text-white md:max-w-160 xl:max-w-200"
            />

            <div className="mt-6 inline-flex items-center gap-3 md:mt-8">
              <Sticker color="brand" size="lg" rotate={-3}>
                <span className="inline-flex items-center gap-2">
                  <span>{edition.friday.slice(-2)}</span>
                  <Triangle className="h-4 w-4 md:h-5 md:w-5" />
                  <span>{edition.saturday.slice(-2)}</span>
                  <Triangle className="h-4 w-4 md:h-5 md:w-5" />
                  <span>{edition.sunday.slice(-2)}</span>
                </span>
              </Sticker>
              <Sticker color="yellow" size="lg" rotate={3}>
                {tHome("month")} {edition.year}
              </Sticker>
            </div>

            <span className="font-display mt-5 text-base font-bold tracking-wider uppercase md:text-lg">
              Itterbeek · Dilbeek
            </span>
          </div>
        </div>
        <div className="relative z-20">
          <PaperTear
            edge="top"
            tear={5}
            color="yellow-400"
            className="top-auto bottom-full translate-y-px"
          />
          <TickerStrip
            items={home?.marquee ?? []}
            speed={50}
            className="bg-yellow-400 text-gray-900"
          />
        </div>
      </section>

      {showWintert && (
        <WintertPromo
          locale={locale}
          edition={wintert}
          nextColor={recap ? "white" : "blue-500"}
        />
      )}

      {recap && (
        <section className="relative isolate bg-white text-gray-900">
          {!showWintert && (
            <PaperTear
              edge="top"
              tear={4}
              color="yellow-400"
              className="absolute inset-x-0 top-0 z-30"
            />
          )}
          <RecapGallery
            photos={recap.photos}
            albumUrl={recap.albumUrl}
            heading={tHome("recap.heading")}
            edition={tHome("recap.edition", { year: edition.year - 1 })}
            cta={tHome("recap.album")}
          />
          <PaperTear
            edge="bottom"
            tear={4}
            color="blue-500"
            className="absolute inset-x-0 bottom-0 z-30"
          />
        </section>
      )}

      <section className="relative bg-blue-500 text-white">
        {!recap && !showWintert && (
          <PaperTear edge="top" tear={4} color="yellow-400" />
        )}
        <Doodle
          shape="asterisk"
          color="linear-sunset"
          rotate={20}
          className="absolute -top-4 -right-40 h-80 md:-top-12 md:-right-24 md:h-96 lg:h-112"
        />
        <Doodle
          shape="coil"
          color="royal-yellow"
          rotate={-12}
          className="absolute bottom-32 left-6 hidden h-32 md:left-12 md:block md:h-40"
        />
        <div className="container-wide section-y relative z-20">
          <div className="mb-10 flex flex-col items-start gap-6 md:mb-14 md:flex-row md:items-end md:justify-between md:gap-10">
            <h2 className="text-7xl leading-[0.85] text-yellow-400 md:text-[10rem] xl:text-[14rem]">
              {tHome("lineup.heading")}
            </h2>
            <Link href="/line-up">
              <Button
                as="span"
                variant="accent"
                size="xl"
                sticker
                iconRight={<ChevronRight />}
              >
                {tHome("lineup.all")}
              </Button>
            </Link>
          </div>

          <div className="grid gap-10 md:grid-cols-3 md:gap-8">
            {headlinerTones.map((tone, i) => (
              <RevealCard key={tone} index={i}>
                <HeadlinerCard
                  artist={headliners.at(i)}
                  edition={edition}
                  locale={locale}
                  tilt={headlinerTilts[i]}
                  tone={tone}
                  tbaLabel={tHome("lineup.tba")}
                />
              </RevealCard>
            ))}
          </div>

          <div className="mt-14 grid gap-5 md:mt-20 md:grid-cols-3 md:gap-6">
            {FESTIVAL_DAYS.map((day, i) => (
              <RevealCard key={day} index={i}>
                <DayMiniCard
                  date={edition[day]}
                  photo={home?.[`${day}Photo`]}
                  index={i}
                  locale={locale}
                />
              </RevealCard>
            ))}
          </div>
        </div>
        <PaperTear edge="bottom" tear={4} color="pink-50" />
      </section>

      <section className="relative overflow-hidden bg-pink-50">
        <Doodle
          shape="radial"
          color="royal-yellow"
          rotate={-15}
          className="absolute -bottom-10 left-1/6 hidden h-100 md:block"
        />
        <div className="container-wide section-y relative z-20 pt-3 md:pt-12">
          <CountdownHero edition={edition} />
          <div className="mt-10 flex flex-col items-center justify-between gap-6 border-t-2 border-gray-900/10 pt-8 md:mt-14 md:flex-row md:gap-10 md:pt-10 lg:grid-cols-12 lg:gap-12">
            <p className="text-base text-gray-700 md:text-lg lg:col-span-7 lg:max-w-2xl">
              {tHome("intro.body")}
            </p>
            <Link href="/info" className="w-full md:w-auto">
              <Button
                variant="brand"
                size="xl"
                fullWidth
                sticker
                iconRight={<ChevronRight />}
              >
                {tCommon("links.info")}
              </Button>
            </Link>
          </div>

          <div className="mt-12 grid gap-6 md:mt-16 md:gap-8 lg:grid-cols-2">
            {pageEvents.map((event, i) => (
              <EventCard
                key={event._id}
                event={event}
                edition={edition}
                locale={locale}
                tone={pageEventTones[i % pageEventTones.length]}
              />
            ))}
          </div>

          <div className="mt-6 grid gap-6 md:mt-8 md:gap-8 lg:grid-cols-3">
            {homeEvents.map((event, i) => (
              <EventCard
                key={event._id}
                event={event}
                edition={edition}
                locale={locale}
                tone={eventTones[i % eventTones.length]}
              />
            ))}

            <article className="shadow-sticker-lg relative overflow-hidden border-2 border-gray-900 bg-pink-300">
              <div className="grid h-full grid-cols-5 items-stretch">
                <div className="relative col-span-2 min-h-40 border-r-2 border-gray-900">
                  <SanityImage
                    image={home?.crewPhoto}
                    fill
                    sizes="(max-width: 1024px) 40vw, 14vw"
                    className="object-cover"
                  />
                  <div className='halftone absolute inset-0 opacity-40 mix-blend-multiply content-[""]' />
                </div>
                <div className="col-span-3 flex flex-col gap-2 p-5 md:p-6">
                  <p className="font-display text-2xl leading-[0.95] md:text-3xl">
                    {tHome("activities.crew.body")}
                  </p>
                  <Link
                    href="/contact"
                    className="font-display mt-auto text-base font-bold text-gray-900 uppercase underline md:text-lg"
                  >
                    {tHome("activities.contact")} →
                  </Link>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className="relative bg-yellow-400">
        <div className="relative isolate">
          <PaperTear
            className="top-0 bottom-auto z-40 translate-y-[-20%]"
            edge="bottom"
            tear={5}
            color="pink-50"
          />
          <PhotoMarquees slides={home?.slideshow ?? []} />
          <PaperTear
            className="top-auto bottom-0 z-40 translate-y-[30%]"
            edge="top"
            tear={5}
            color="brand-500"
          />
        </div>
      </section>

      {aftermovieId && (
        <section className="bg-brand-500 relative text-pink-50">
          <Doodle
            shape="star"
            color="royal-yellow"
            rotate={-12}
            className="absolute right-1/4 bottom-12 hidden h-12 md:block md:h-16"
          />
          <ConsentVideo youtubeId={aftermovieId} />
        </section>
      )}

      <section className="bg-brand-500 relative text-pink-50">
        <Doodle
          shape="star"
          color="pink"
          rotate={10}
          className="absolute -top-12 -right-12 h-48 md:-top-16 md:-right-16 md:h-80 lg:h-96"
        />
        <Doodle
          shape="plus"
          color="royal-yellow"
          rotate={-8}
          className="absolute right-1/4 bottom-12 hidden h-10 md:block md:h-14"
        />
        <div className="container-wide relative z-20 pt-12 pb-[max(6rem,13vw)] md:pt-24">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            {home?.numbers?.map(({ key, value, label }, i) => {
              const { tone, tilt } = numberStyles[i % numberStyles.length];
              return (
                <div
                  key={key}
                  className={`shadow-sticker-lg relative border-2 border-gray-900 px-6 py-8 ${tone}`}
                  style={{ transform: `rotate(${String(tilt)}deg)` }}
                >
                  <span className="font-display block text-7xl leading-[0.85] font-bold md:text-8xl xl:text-9xl">
                    {value}
                  </span>
                  <span className="font-display mt-2 block text-xl leading-none font-bold uppercase md:text-2xl">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
        <PaperTear edge="bottom" tear={1} color="pink-50" />
      </section>

      <section className="relative bg-pink-50">
        <Doodle
          shape="lips"
          color="80s-gum"
          className="absolute -right-20 -bottom-20 h-40 md:-right-20 md:-bottom-16 md:h-80 lg:h-96"
        />
        <Doodle
          shape="cross"
          color="pink"
          accent="summer-red"
          rotate={50}
          className="absolute -top-12 right-0 h-12 md:-top-20 md:right-20 md:h-20"
        />
        <Doodle
          shape="cross"
          color="pink"
          accent="summer-red"
          rotate={6}
          className="absolute top-12 -right-20 h-40 lg:top-0 lg:right-40 lg:h-80"
        />
        <div className="container-wide section-y relative z-20 grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="text-brand-500 text-7xl leading-[0.85] md:text-9xl">
              {tHome("partners.heading")}
            </h2>
            <p className="mt-6 max-w-md text-base text-gray-700 md:text-lg">
              {tHome("partners.body")}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/partners">
                <Button
                  as="span"
                  variant="ink"
                  size="xl"
                  sticker
                  iconRight={<ChevronRight />}
                >
                  {tHome("partners.all")}
                </Button>
              </Link>
              <Link href="/contact">
                <Button
                  as="span"
                  variant="accent"
                  size="xl"
                  sticker
                  iconRight={<ChevronRight />}
                >
                  {tHome("partners.become")}
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
              {partners.map((partner, i) => (
                <PartnerLink
                  key={partner._id}
                  partner={partner}
                  className={cn(
                    "group shadow-sticker-sm relative flex aspect-square items-center justify-center border-2 border-gray-900 bg-gray-900 p-4",
                    partner.website &&
                      "transition-transform hover:-translate-y-1",
                  )}
                  style={{
                    transform: `rotate(${String(((i % 4) - 1.5) * 1.5)}deg)`,
                  }}
                >
                  <PartnerLogo
                    partner={partner}
                    className="h-auto max-h-12 w-auto opacity-90 transition-opacity group-hover:opacity-100 md:max-h-16"
                  />
                </PartnerLink>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
