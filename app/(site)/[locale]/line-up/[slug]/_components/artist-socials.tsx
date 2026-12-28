import { SOCIAL_ICONS } from "@components/social-icons";
import { cn } from "@lib/utils";

import type { ArtistSocial } from "@/sanity/lib/types";

const TILES: Record<ArtistSocial["network"], string> = {
  spotify: "bg-[#1DB954] text-white",
  instagram:
    "bg-[linear-gradient(45deg,#f09433,#e66833,#dc2743,#cc2366,#bc1888)] text-white",
  facebook: "bg-[#1877F2] text-white",
  tiktok: "bg-black text-white",
  youtube: "bg-[#FF0000] text-white",
  soundcloud: "bg-[#FF5500] text-white",
  website: "bg-yellow-300 text-gray-900",
};

const TILT = [-3, 2, -2];

type Props = {
  socials: ArtistSocial[];
  heading: string;
};

export function ArtistSocials({ socials, heading }: Props) {
  if (socials.length === 0) return null;
  return (
    <div className="mt-8 md:mt-10">
      <span className="font-display block text-xs font-bold tracking-wider text-gray-900/70 uppercase md:text-sm">
        {heading}
      </span>
      <ul className="mt-3 flex flex-wrap gap-3 md:gap-4">
        {socials.map((social, i) => {
          const { Icon, label } = SOCIAL_ICONS[social.network];
          return (
            <li key={`${social.network}-${social.url}`}>
              <a
                href={social.url}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={label}
                style={{
                  transform: `rotate(${String(TILT[i % TILT.length])}deg)`,
                }}
                className={cn(
                  "font-display shadow-sticker inline-flex items-center gap-0 border-2 border-gray-900 p-3 text-sm font-bold uppercase transition-transform hover:-translate-y-0.5 hover:rotate-0 focus-visible:-translate-y-0.5 focus-visible:rotate-0 focus-visible:outline-none md:gap-2 md:px-4 md:py-2.5 md:text-base",
                  TILES[social.network],
                )}
              >
                <Icon className="h-5 w-5 md:h-5 md:w-5" />
                <span className="sr-only md:not-sr-only">{label}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
