import { PortableTextLink } from "@components/portable-text-link";
import { cn } from "@lib/utils";
import { getYoutubeId } from "@lib/youtube";
import { PortableText, type PortableTextComponents } from "next-sanity";

import type { Artist } from "@/sanity/lib/types";

const components: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <p className="leading-relaxed font-semibold md:text-xl">{children}</p>
    ),
  },
  marks: {
    strong: ({ children }) => (
      <strong className="text-brand-500 font-bold">{children}</strong>
    ),
    em: ({ children }) => <em className="italic">{children}</em>,
    link: ({ value, children }) => (
      <PortableTextLink
        value={value as { href?: string }}
        className="text-brand-500 transition-[text-decoration-thickness]"
      >
        {children}
      </PortableTextLink>
    ),
  },
  types: {
    soundcloud: ({ value }) => {
      const url = (value as { url?: string } | undefined)?.url ?? "";
      if (!/^https?:\/\/(www\.)?soundcloud\.com\//.test(url)) return null;
      const src = `https://w.soundcloud.com/player/?url=${encodeURIComponent(
        url,
      )}&color=%23ff5500&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false`;
      return (
        <figure className="my-10 md:my-12">
          <div className="shadow-sticker-lg relative -rotate-1 border-2 border-gray-900 bg-gray-900 md:rotate-1">
            <iframe
              src={src}
              title="SoundCloud player"
              allow="autoplay"
              className="block h-41.5 w-full"
            />
          </div>
        </figure>
      );
    },
    youtube: ({ value }) => {
      const url = (value as { url?: string } | undefined)?.url ?? "";
      const id = getYoutubeId(url);
      if (!id) return null;
      return (
        <figure className="my-10 md:my-12">
          <div className="shadow-sticker-lg relative -rotate-1 border-2 border-gray-900 bg-gray-900 md:rotate-1">
            <div className="relative aspect-video w-full">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${id}`}
                title="YouTube video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                className="absolute inset-0 h-full w-full"
              />
            </div>
          </div>
        </figure>
      );
    },
  },
};

export function ArtistBio({
  bio,
  fallback,
  className,
}: {
  bio: Artist["bio"];
  fallback: string;
  className?: string;
}) {
  if (bio.length === 0) {
    return (
      <p className={cn("text-lg text-gray-500 italic", className)}>
        {fallback}
      </p>
    );
  }
  return (
    <div className={cn("space-y-6", className)}>
      <PortableText value={bio} components={components} />
    </div>
  );
}
