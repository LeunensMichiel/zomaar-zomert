import type {
  ARTIST_QUERY_RESULT,
  ARTISTS_QUERY_RESULT,
  EVENT_PAGE_QUERY_RESULT,
  EVENTS_QUERY_RESULT,
  HISTORY_ENTRIES_QUERY_RESULT,
  INFO_BLOCKS_QUERY_RESULT,
  MENU_QUERY_RESULT,
  PARTNERS_QUERY_RESULT,
  RECAP_QUERY_RESULT,
  SITE_SETTINGS_QUERY_RESULT,
  WINTERT_QUERY_RESULT,
} from "../types.generated";

export type SanityImage = NonNullable<ARTISTS_QUERY_RESULT[number]["image"]>;

export type ArtistCard = ARTISTS_QUERY_RESULT[number];
export type Artist = NonNullable<ARTIST_QUERY_RESULT>;
export type ArtistSocial = NonNullable<Artist["socials"]>[number];

export type FestivalEvent = EVENTS_QUERY_RESULT[number];
export type EventPage = NonNullable<EVENT_PAGE_QUERY_RESULT>;
export type EventPageSlug = NonNullable<FestivalEvent["detailPage"]>;
export type GpxRoute = NonNullable<EventPage["gpxRoutes"]>[number];

export type RecapPhoto = NonNullable<
  NonNullable<RECAP_QUERY_RESULT>["photos"]
>[number];

export type SiteSettings = NonNullable<SITE_SETTINGS_QUERY_RESULT>;
export type SocialNetwork = NonNullable<
  SiteSettings["socials"]
>[number]["network"];

export type WintertEdition = NonNullable<WINTERT_QUERY_RESULT>;

export type Partner = PARTNERS_QUERY_RESULT[number];
export type MenuItem = MENU_QUERY_RESULT[number];
export type HistoryPhoto = NonNullable<
  HISTORY_ENTRIES_QUERY_RESULT[number]["images"]
>[number];
export type InfoBlock = INFO_BLOCKS_QUERY_RESULT[number];
