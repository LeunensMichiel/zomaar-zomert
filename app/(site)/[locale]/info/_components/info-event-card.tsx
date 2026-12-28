import { Button } from "@components/ui/button";
import { Link } from "@lib/i18n/navigation";
import type { Locale } from "@lib/i18n/routing";
import { type Edition, isDetailsVisible } from "@lib/models";
import { formatTimeRange, formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";
import { ChevronRight } from "lucide-react";
import { getTranslations } from "next-intl/server";

import type { FestivalEvent } from "@/sanity/lib/types";

import { EventSignup } from "../../_components/event-signup";

/** Large for events with their own page, small for the rest. */
export async function InfoEventCard({
  event,
  edition,
  locale,
}: {
  event: FestivalEvent;
  edition: Edition;
  locale: Locale;
}) {
  const t = await getTranslations({ locale, namespace: "info.activities" });
  const detailsVisible = isDetailsVisible(event);
  const isLarge = !!event.detailPage;

  return (
    <article
      className={cn(
        "shadow-sticker flex h-full flex-col border-2 border-gray-900 bg-pink-50 text-gray-900",
        isLarge ? "p-6 md:p-8" : "p-5 md:p-6",
      )}
    >
      <span className="font-display text-xs font-bold tracking-wider text-blue-700 uppercase md:text-sm">
        {[
          formatWeekday(edition[event.day], locale),
          detailsVisible && formatTimeRange(event.startTime, event.endTime),
          detailsVisible && event.price,
        ]
          .filter(Boolean)
          .join(" · ")}
      </span>
      <h3
        className={cn(
          "font-display mt-2 leading-[0.95] font-bold uppercase",
          isLarge ? "text-3xl md:text-4xl" : "text-2xl md:text-3xl",
        )}
      >
        {event.name}
      </h3>
      <p
        className={cn(
          "flex-1 text-sm leading-relaxed whitespace-pre-line md:text-base",
          isLarge ? "mt-3" : "mt-2",
        )}
      >
        {detailsVisible
          ? event.description || event.summary || event.teaser
          : `${event.teaser} ${t("tba", { year: edition.year })}`}
      </p>
      {event.detailPage ? (
        <Link href={`/${event.detailPage}`} className="mt-6">
          <Button
            as="span"
            variant="sky"
            size="lg"
            sticker
            iconRight={<ChevronRight />}
          >
            {t("readMore")}
          </Button>
        </Link>
      ) : (
        <EventSignup
          event={event}
          locale={locale}
          variant="brand"
          size="sm"
          className="mt-5"
        />
      )}
    </article>
  );
}
