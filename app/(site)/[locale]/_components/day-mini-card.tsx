import { SanityImage } from "@components/sanity-image";
import { Link } from "@lib/i18n/navigation";
import { type Locale } from "@lib/i18n/routing";
import { formatDate, formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";

import type { SanityImage as Photo } from "@/sanity/lib/types";

type Props = {
  date: string;
  photo: Photo | null | undefined;
  index: number;
  locale: Locale;
};

const tones = [
  { bg: "bg-yellow-400 text-gray-900", tilt: -1.5 },
  { bg: "bg-pink-50 text-gray-900", tilt: 1.2 },
  { bg: "bg-pink-300 text-gray-900", tilt: -0.8 },
];

export function DayMiniCard({ date, photo, index, locale }: Props) {
  const tone = tones[index % tones.length];
  const weekday = formatWeekday(date, locale);

  return (
    <Link
      href={{ pathname: "/line-up", query: { date } }}
      className={cn(
        "group relative flex items-stretch border-2 border-gray-900",
        "shadow-sticker transition-transform hover:-translate-y-1",
        tone.bg,
      )}
      style={{ transform: `rotate(${String(tone.tilt)}deg)` }}
    >
      <div className="relative aspect-square w-20 shrink-0 overflow-hidden border-r-2 border-gray-900 md:w-24">
        <SanityImage
          image={photo}
          alt={weekday}
          fill
          sizes="96px"
          className="object-cover transition-transform group-hover:scale-[1.06]"
        />
        <div className='halftone absolute inset-0 opacity-25 mix-blend-multiply content-[""]' />
      </div>
      <div className="flex flex-1 items-center justify-between gap-3 px-3 py-3 md:px-4">
        <div className="flex flex-col">
          <span className="font-display text-xl leading-[0.95] font-bold uppercase md:text-2xl">
            {weekday}
          </span>
          <span className="font-display mt-1 text-xs leading-none font-bold tracking-wider uppercase opacity-75 md:text-sm">
            {formatDate(date, locale, { day: "numeric", month: "short" })}
          </span>
        </div>
        <span
          aria-hidden="true"
          className="font-display text-2xl leading-none transition-transform group-hover:translate-x-1 md:text-3xl"
        >
          →
        </span>
      </div>
    </Link>
  );
}
