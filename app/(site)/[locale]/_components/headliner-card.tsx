import { SanityImage } from "@components/sanity-image";
import { Sticker } from "@components/sticker";
import { Link } from "@lib/i18n/navigation";
import { type Locale } from "@lib/i18n/routing";
import { type Edition } from "@lib/models";
import { formatTimeRange, formatWeekday } from "@lib/time";
import { cn } from "@lib/utils";

import type { ArtistCard } from "@/sanity/lib/types";

import { TBACard } from "./tba-card";

type Props = {
  /** Without one, the card promises a name to follow. */
  artist: ArtistCard | undefined;
  edition: Edition;
  locale: Locale;
  /** Decorative tilt in degrees. */
  tilt?: number;
  /** Background color of the card frame. */
  tone?: "blue" | "yellow" | "pink" | "brand";
  /** Label for the wax-seal sticker on TBA placeholder cards. */
  tbaLabel: string;
};

const toneClass: Record<NonNullable<Props["tone"]>, string> = {
  blue: "bg-blue-500 text-white",
  yellow: "bg-yellow-400 text-gray-900",
  pink: "bg-pink-300 text-gray-900",
  brand: "bg-brand-500 text-white",
};

const cardFrame =
  "group relative flex h-full flex-col border-2 border-gray-900 shadow-sticker md:shadow-sticker-lg";

export function HeadlinerCard({
  artist,
  edition,
  locale,
  tilt = 0,
  tone = "blue",
  tbaLabel,
}: Props) {
  if (!artist) {
    return <TBACard tone={tone} tilt={tilt} tbaLabel={tbaLabel} size="lg" />;
  }

  const { name, slug, image } = artist;
  const [{ day, start, end }] = artist.sets;

  return (
    <Link
      href={{ pathname: "/line-up/[slug]", params: { slug } }}
      className={cn(
        cardFrame,
        "transition-transform hover:-translate-y-1",
        toneClass[tone],
      )}
      style={{ transform: `rotate(${String(tilt)}deg)` }}
    >
      <div className="relative aspect-4/5 overflow-hidden border-b-2 border-gray-900">
        <SanityImage
          image={image}
          alt={name}
          fill
          sizes="(max-width: 768px) 90vw, 33vw"
          className="object-cover transition-transform group-hover:scale-105"
        />
        <div className="absolute top-3 left-3 z-20">
          <Sticker color="ink" size="sm" rotate={-6}>
            {[formatWeekday(edition[day], locale), formatTimeRange(start, end)]
              .filter(Boolean)
              .join(" · ")}
          </Sticker>
        </div>
      </div>
      <div className="flex flex-1 items-center justify-between gap-2 px-4 py-4 md:px-5">
        <span className="font-display block text-3xl leading-[0.9] font-bold wrap-break-word uppercase lg:text-5xl xl:text-6xl">
          {name}
        </span>
        <span
          aria-hidden="true"
          className="font-display text-3xl leading-none lg:text-4xl"
        >
          →
        </span>
      </div>
    </Link>
  );
}
