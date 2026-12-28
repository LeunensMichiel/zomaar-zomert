"use client";

import { SanityImage } from "@components/sanity-image";
import { Sticker } from "@components/sticker";
import { Link } from "@lib/i18n/navigation";
import { formatShortWeekday, formatTimeRange, formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";
import { useLocale } from "next-intl";
import type { ComponentProps } from "react";

import type { SanityImage as Photo } from "@/sanity/lib/types";

export type LineUpTone = "blue" | "brand" | "pink";

type Props = {
  href: ComponentProps<typeof Link>["href"];
  name: string;
  photo: Photo | null;
  date: string;
  start: string | null;
  end: string | null;
  tone: LineUpTone;
  tilt?: number;
};

const toneClass: Record<LineUpTone, string> = {
  blue: "bg-blue-500 text-white",
  brand: "bg-brand-500 text-white",
  pink: "bg-pink-300 text-gray-900",
};

/** An act or a side activity: both have a photo, a day and a time. */
export function LineUpCard({
  href,
  name,
  photo,
  date,
  start,
  end,
  tone,
  tilt = 0,
}: Props) {
  const locale = useLocale();
  const time = formatTimeRange(start, end);
  const withTime = (day: string) => [day, time].filter(Boolean).join(" · ");

  return (
    <Link
      href={href}
      className={cn(
        "group shadow-sticker md:shadow-sticker-lg relative flex h-full w-full cursor-pointer flex-col border-2 border-gray-900 text-left transition-transform hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-none",
        toneClass[tone],
      )}
      style={{ transform: `rotate(${String(tilt)}deg)` }}
    >
      <div className="relative aspect-4/5 overflow-hidden border-b-2 border-gray-900">
        <SanityImage
          image={photo}
          alt={name}
          fill
          sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
          className="object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute top-2 left-2 z-20 md:top-3 md:left-3">
          {/* Smaller on phones, so it covers less of the artist's face. */}
          <Sticker
            color="ink"
            size="sm"
            rotate={-6}
            className="px-2 py-1 text-xs md:px-3 md:py-1.5 md:text-base"
          >
            <span className="md:hidden">
              {withTime(formatShortWeekday(date, locale))}
            </span>
            <span className="hidden md:inline">
              {withTime(formatWeekday(date, locale))}
            </span>
          </Sticker>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end px-4 py-3 md:px-5 md:py-4">
        <div className="flex items-baseline justify-between gap-2">
          <span className="font-display block text-xl leading-[0.9] font-bold wrap-break-word uppercase md:text-2xl xl:text-3xl">
            {name}
          </span>
          <span
            aria-hidden="true"
            className="font-display text-2xl leading-none md:text-3xl"
          >
            →
          </span>
        </div>
      </div>
    </Link>
  );
}
