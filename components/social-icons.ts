import { Facebook } from "@components/icons/facebook";
import { Instagram } from "@components/icons/instagram";
import { Soundcloud } from "@components/icons/soundcloud";
import { Spotify } from "@components/icons/spotify";
import { Tiktok } from "@components/icons/tiktok";
import { Youtube } from "@components/icons/youtube";
import { Globe } from "lucide-react";
import type { ComponentType } from "react";

import type { SocialNetwork } from "@/sanity/lib/types";

export const SOCIAL_ICONS: Record<
  SocialNetwork,
  { Icon: ComponentType<{ className?: string }>; label: string }
> = {
  instagram: { Icon: Instagram, label: "Instagram" },
  facebook: { Icon: Facebook, label: "Facebook" },
  spotify: { Icon: Spotify, label: "Spotify" },
  youtube: { Icon: Youtube, label: "YouTube" },
  tiktok: { Icon: Tiktok, label: "TikTok" },
  soundcloud: { Icon: Soundcloud, label: "SoundCloud" },
  website: { Icon: Globe, label: "Website" },
};
