"use client";

import { Sticker } from "@components/sticker";
import { usePathname, useRouter } from "@lib/i18n/navigation";
import { type Edition, FESTIVAL_DAYS } from "@lib/models";
import { formatShortWeekday, formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";
import { motion, stagger, useReducedMotion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { type ReactNode, useCallback, useMemo } from "react";

import type { ArtistCard, FestivalEvent } from "@/sanity/lib/types";

import { TBACard } from "../../_components/tba-card";
import { LineUpCard, type LineUpTone } from "./line-up-card";

type LineUpEvent = Pick<
  FestivalEvent,
  "_id" | "day" | "startTime" | "endTime" | "detailPage" | "name" | "photo"
>;

// One slot per set, so an act that plays twice shows on both days.
type LineUpItem =
  | { kind: "artist"; key: string; artist: ArtistCard; set: ArtistSet }
  | { kind: "event"; key: string; event: LineUpEvent }
  | { kind: "tba"; key: string };
type ArtistSet = ArtistCard["sets"][number];

const toneCycle: LineUpTone[] = [
  "blue",
  "brand",
  "pink",
  "brand",
  "pink",
  "blue",
];
const tiltCycle = [-1.5, 1.2, -0.8, 0.9, -1.2, 1.5];

// Four cycling origins for the "deal" entry animation. Cards fly in
// from these four corners in sequence — bottom-left, top-right,
// bottom-right, top-left — so the deal looks like a dealer slinging
// cards across a table rather than all coming from one direction.
// Distances are intentionally small: a smaller travel area means a
// smaller per-frame "dirty rectangle" for the compositor to repaint,
// which is the main Safari frame-budget cost during the entrance.
const DEAL_ORIGINS = [
  { x: -160, y: 120 },
  { x: 160, y: -130 },
  { x: 160, y: 120 },
  { x: -160, y: -130 },
] as const;

// Sets before 06:00 are after-midnight closers, sorted to the night's end.
const nightSortKey = ({ start }: ArtistSet) => {
  if (!start) return Number.POSITIVE_INFINITY;
  const [hours, minutes] = start.split(":").map(Number);
  return (hours < 6 ? hours + 24 : hours) * 60 + minutes;
};

const MIN_CARDS_PER_DAY = 4;

type Props = {
  edition: Edition;
  artists: ArtistCard[];
  events: LineUpEvent[];
  children?: ReactNode;
};

export function LineUpClient({ edition, artists, events, children }: Props) {
  const t = useTranslations("line-up");
  const lang = useLocale();
  const router = useRouter();
  // This client only renders inside /line-up, so the pathname union
  // collapses to the static route.
  const pathname = usePathname() as "/line-up";
  const searchParams = useSearchParams();
  const reducedMotion = useReducedMotion();
  const currentDate = searchParams.get("date");
  const showAll = !currentDate;

  const byDay = useMemo(() => {
    const result: Record<string, LineUpItem[]> = {};
    for (const day of FESTIVAL_DAYS) {
      const list: LineUpItem[] = artists
        .flatMap((artist) =>
          artist.sets
            .filter((set) => set.day === day)
            .map((set) => ({ artist, set })),
        )
        .sort((a, b) => nightSortKey(a.set) - nightSortKey(b.set))
        .map(({ artist, set }) => ({
          kind: "artist",
          key: `${artist._id}-${set.key}`,
          artist,
          set,
        }));
      for (const event of events.filter((e) => e.day === day)) {
        list.push({ kind: "event", key: event._id, event });
      }
      while (list.length < MIN_CARDS_PER_DAY) {
        list.push({ kind: "tba", key: `tba-${String(list.length)}` });
      }
      result[edition[day]] = list;
    }
    return result;
  }, [edition, artists, events]);

  const handleDaySelect = useCallback(
    (date: string | null) => {
      if (date === null) {
        router.replace({ pathname }, { scroll: false });
      } else {
        router.replace({ pathname, query: { date } }, { scroll: false });
      }
    },
    [pathname, router],
  );

  const visibleDates = showAll
    ? edition.dates
    : edition.dates.filter((d) => d === currentDate);

  // Star backdrop rotates with the active filter — gives the page a
  // single piece of moving geometry that responds to interaction
  // without re-rendering the whole grid.
  const starRotation = currentDate
    ? (edition.dates.indexOf(currentDate) + 1) * 45
    : 0;

  // The short names keep the filters on one line on phones.
  const filters: { value: string | null; label: string; short: string }[] = [
    { value: null, label: t("filter.all"), short: t("filter.all") },
    ...edition.dates.map((date) => ({
      value: date,
      label: formatWeekday(date, lang),
      short: formatShortWeekday(date, lang),
    })),
  ];

  return (
    <section className="bg-80s-gum relative isolate overflow-hidden text-pink-50">
      <div
        aria-hidden="true"
        className="halftone pointer-events-none absolute inset-0 z-0 opacity-25"
      />
      {/* Star backdrop — yellow ZZ asterisk-burst that rotates with the
          active filter. Sits at low opacity behind the header so the
          chunky block + filter chips read clearly on top. */}
      <motion.img
        src="/assets/star-tear.svg"
        alt=""
        aria-hidden="true"
        animate={{ rotate: starRotation }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { type: "spring", duration: 1.2, bounce: 0.2 }
        }
        className="pointer-events-none absolute -top-6 left-1/2 z-0 h-72 -translate-x-1/2 opacity-40 md:-top-12 md:h-96 lg:h-112"
      />

      <div className="container-wide relative z-20 pt-24 pb-[max(5rem,8vw)] md:pt-32">
        {/* Centered chunky-block headline — third position variation
            after /info (left) and /contact (right). Yellow block + red
            text breaks the gray-900 trend used on the other two. */}
        <div className="text-center">
          <h1 className="font-display shadow-sticker-lg text-brand-500 inline-block rotate-1 bg-yellow-400 px-5 py-2 text-5xl leading-[0.9] font-bold uppercase md:px-7 md:py-3 md:text-7xl xl:text-8xl">
            {t("hero.title")}
          </h1>
        </div>

        {/* Filter chips — `layoutId="filter-pill"` slides the active
            yellow indicator between chips on click. Pukkelpop-style.
            `relative z-10` keeps the row's hit area above the rotated
            h1 sibling — without it the h1's rotated bounding box
            can clip the top edge of the leftmost chip and swallow taps
            on Android Chrome. */}
        <div className="relative z-10 mt-8 flex flex-wrap items-center justify-center gap-2 md:mt-10 md:gap-3">
          {filters.map(({ value, label, short }) => {
            const isActive =
              (value === null && showAll) || value === currentDate;
            return (
              <button
                key={value ?? "all"}
                onClick={() => {
                  handleDaySelect(value);
                }}
                className={cn(
                  "font-display relative min-h-11 touch-manipulation px-4 py-3 text-base font-bold tracking-wide uppercase transition-colors md:px-5 md:py-2.5 md:text-lg",
                  isActive
                    ? "text-gray-900"
                    : "text-pink-50 hover:text-yellow-300",
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="filter-pill"
                    className="shadow-sticker pointer-events-none absolute inset-0 -z-10 border-2 border-gray-900 bg-yellow-400"
                    transition={
                      reducedMotion
                        ? { duration: 0 }
                        : { type: "spring", duration: 0.4, bounce: 0.2 }
                    }
                  />
                )}
                <span className="relative md:hidden">{short}</span>
                <span className="relative hidden md:inline">{label}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-12 grid gap-y-12 md:mt-16 md:gap-y-24">
          {visibleDates.map((date, dayIndex) => (
            <DaySection
              key={`${currentDate ?? "all"}-${date}`}
              date={date}
              items={byDay[date]}
              showHeading={showAll}
              dayName={formatWeekday(date, lang)}
              tbaLabel={t("tba")}
              animationType={showAll ? "deal" : "flip"}
              dayIndex={dayIndex}
            />
          ))}
        </div>
      </div>
      {children}
    </section>
  );
}

type DaySectionProps = {
  date: string;
  dayName: string;
  items: LineUpItem[];
  showHeading: boolean;
  tbaLabel: string;
  animationType: "deal" | "flip";
  dayIndex: number;
};

function DaySection({
  date,
  items,
  showHeading,
  dayName,
  tbaLabel,
  animationType,
  dayIndex,
}: DaySectionProps) {
  // Two animation modes:
  // - "flip" — used when a single day is selected. Cards enter
  //   edge-on (rotateY -90°) and rotate to flat, like a deck being
  //   flipped face-up.
  // - "deal" — used in "all" view. Each card is "thrown" from
  //   above with a slightly varied trajectory and rotation, like a
  //   dealer sliding cards across a table. Day sections deal
  //   sequentially via `delayChildren` offset by `dayIndex`.
  // Shuffled order so flip stagger fires in random sequence rather
  // than left-to-right. Re-rolls on each filter switch (keyed by
  // animationKey) so users get a fresh order every time. Math.random
  // in render is impure; the useMemo + identity deps keep it stable
  // between switches.
  const shuffleOrder = useMemo(() => {
    const order = items.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) {
      // eslint-disable-next-line react-hooks/purity
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    return order;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const containerVariants = {
    hidden: { opacity: 1 },
    show: {
      opacity: 1,
      transition:
        animationType === "deal"
          ? {
              delayChildren: stagger(0.09, {
                startDelay: 0.1 + dayIndex * 0.35,
              }),
            }
          : {
              // Flip mode handles delay per-card via the shuffled
              // order in `flipItem.show` — no parent stagger.
              delayChildren: 0.05,
            },
    },
  };

  const flipItem = {
    hidden: { opacity: 0, rotateY: -90, scale: 0.85 },
    show: (i: number) => ({
      opacity: 1,
      rotateY: 0,
      scale: 1,
      transition: {
        duration: 0.55,
        ease: [0.22, 0.61, 0.36, 1] as const,
        delay: shuffleOrder[i] * 0.1,
      },
    }),
  };

  // Deal variants — each card flies in from one of four corners
  // (bottom-left, top-right, bottom-right, top-left), cycled by
  // index. Combined with a varied start rotation, this reads as a
  // dealer slinging cards across a table from different positions
  // rather than dropping them straight from above.
  const dealItem = {
    hidden: (i: number) => {
      const origin = DEAL_ORIGINS[i % DEAL_ORIGINS.length];
      return {
        opacity: 0,
        x: origin.x,
        y: origin.y,
        rotate: -45 + ((i * 17) % 90),
        scale: 0.95,
      };
    },
    show: {
      opacity: 1,
      x: 0,
      y: 0,
      rotate: 0,
      scale: 1,
      transition: { type: "spring" as const, duration: 0.7, bounce: 0.3 },
    },
  };

  const itemVariants = animationType === "deal" ? dealItem : flipItem;

  // Flip mode needs `perspective` on the parent for the 3D rotateY
  // to read as a real hinge. Deal mode is 2D and doesn't need it.
  const gridStyle =
    animationType === "flip" ? { perspective: "1200px" } : undefined;

  return (
    <div>
      {showHeading && (
        <div className="mb-6 md:mb-8">
          <Sticker color="brand" size="lg" rotate={-3}>
            {dayName}
          </Sticker>
        </div>
      )}
      <motion.div
        initial="hidden"
        animate="show"
        variants={containerVariants}
        style={gridStyle}
        className="grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6 lg:grid-cols-4 lg:gap-8"
      >
        {items.map((item, i) => (
          // Reduced motion in CSS: dropping the variants would leave the
          // server's hidden styles in place.
          <motion.div
            key={item.key}
            custom={i}
            variants={itemVariants}
            className="motion-reduce:transform-none! motion-reduce:opacity-100!"
          >
            <LineUpItemCard
              item={item}
              date={date}
              tone={toneCycle[i % toneCycle.length]}
              tilt={tiltCycle[i % tiltCycle.length]}
              tbaLabel={tbaLabel}
            />
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

function LineUpItemCard({
  item,
  tbaLabel,
  ...card
}: {
  item: LineUpItem;
  tbaLabel: string;
  date: string;
  tone: LineUpTone;
  tilt: number;
}) {
  switch (item.kind) {
    case "tba":
      return <TBACard tone={card.tone} tilt={card.tilt} tbaLabel={tbaLabel} />;
    case "event": {
      const { name, photo, startTime, endTime, detailPage } = item.event;
      return (
        <LineUpCard
          {...card}
          href={
            detailPage
              ? `/${detailPage}`
              : { pathname: "/info", hash: "activiteiten" }
          }
          name={name}
          photo={photo}
          start={startTime}
          end={endTime}
        />
      );
    }
    case "artist": {
      const { name, slug, image } = item.artist;
      return (
        <LineUpCard
          {...card}
          href={{ pathname: "/line-up/[slug]", params: { slug } }}
          name={name}
          photo={image}
          start={item.set.start}
          end={item.set.end}
        />
      );
    }
  }
}
