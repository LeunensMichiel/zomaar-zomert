import { SanityImage } from "@components/sanity-image";
import { Sticker } from "@components/sticker";
import { Button } from "@components/ui/button";
import { Link } from "@lib/i18n/navigation";
import type { Locale } from "@lib/i18n/routing";
import { type Edition, isDetailsVisible } from "@lib/models";
import { formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";
import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { FestivalEvent } from "@/sanity/lib/types";

import { EventSignup } from "./event-signup";

type Tone = "night" | "red" | "yellow" | "blue";

const TONES = {
  night: {
    card: "bg-blue-900 text-white",
    body: "text-blue-50",
    sticker: "yellow",
    button: "accent",
  },
  red: {
    card: "bg-brand-500 text-white",
    body: "text-pink-50",
    sticker: "ink",
    button: "ink",
  },
  yellow: { card: "bg-yellow-400", body: "", sticker: "ink", button: "brand" },
  blue: {
    card: "bg-blue-500 text-white",
    body: "",
    sticker: "yellow",
    button: "accent",
  },
} as const satisfies Record<Tone, object>;

/** Large for events with their own page, small for the rest. */
export async function EventCard({
  event,
  edition,
  locale,
  tone,
}: {
  event: FestivalEvent;
  edition: Edition;
  locale: Locale;
  tone: Tone;
}) {
  const t = await getTranslations({ locale, namespace: "home.activities" });
  const { card, body, sticker, button } = TONES[tone];
  const isLarge = !!event.detailPage;
  const detailsVisible = isDetailsVisible(event);

  return (
    <article
      className={cn(
        "shadow-sticker-lg relative flex flex-col overflow-hidden border-2 border-gray-900",
        card,
      )}
    >
      <div className="relative aspect-16/10 overflow-hidden border-b-2 border-gray-900">
        <SanityImage
          image={event.photo}
          fill
          sizes={`(max-width: 1024px) 100vw, ${isLarge ? "50vw" : "33vw"}`}
          className="object-cover"
        />
        <div className='halftone absolute inset-0 opacity-30 mix-blend-multiply content-[""]' />
        <div className="absolute top-4 left-4">
          <Sticker color={sticker} size={isLarge ? "md" : "sm"} rotate={-6}>
            {detailsVisible
              ? formatWeekday(edition[event.day], locale)
              : t("tba", { year: edition.year })}
          </Sticker>
        </div>
      </div>
      <div
        className={cn(
          "flex grow flex-col",
          isLarge ? "gap-4 p-6 md:p-8" : "gap-3 p-5 md:p-6",
        )}
      >
        <h3
          className={cn(
            "leading-[0.95]",
            isLarge
              ? "text-3xl text-yellow-400 md:text-5xl"
              : "text-2xl md:text-3xl",
          )}
        >
          {event.name}
        </h3>
        <p
          className={cn(
            "flex-1",
            isLarge ? "text-base md:text-lg" : "text-sm md:text-base",
            body,
          )}
        >
          {(detailsVisible && event.summary) || event.teaser}
        </p>
        {event.detailPage ? (
          <Link
            href={`/${event.detailPage}`}
            className="mt-auto w-full md:w-auto"
          >
            <Button
              as="span"
              variant={button}
              size="xl"
              fullWidth
              sticker
              iconRight={<ChevronRight />}
            >
              {t("discover")}
            </Button>
          </Link>
        ) : (
          <EventSignup
            event={event}
            locale={locale}
            variant={button}
            size="lg"
            className="mt-auto"
          />
        )}
      </div>
    </article>
  );
}
