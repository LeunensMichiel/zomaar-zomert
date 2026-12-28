import "server-only";

import type { Locale } from "@lib/i18n/routing";
import { type Edition, isRecapWindow } from "@lib/models";

import type {
  ARTIST_QUERY_RESULT,
  ARTIST_SLUGS_QUERY_RESULT,
  ARTISTS_QUERY_RESULT,
  CREW_PHOTO_QUERY_RESULT,
  EVENT_PAGE_QUERY_RESULT,
  EVENTS_QUERY_RESULT,
  FEATURED_PARTNERS_QUERY_RESULT,
  GPX_ROUTE_QUERY_RESULT,
  HEADLINERS_QUERY_RESULT,
  HISTORY_ENTRIES_QUERY_RESULT,
  HOME_PAGE_QUERY_RESULT,
  INFO_BLOCKS_QUERY_RESULT,
  MENU_QUERY_RESULT,
  PARTNERS_QUERY_RESULT,
  RECAP_QUERY_RESULT,
  SITE_SETTINGS_QUERY_RESULT,
  WINTERT_QUERY_RESULT,
} from "../types.generated";
import { client } from "./client";
import {
  ARTIST_QUERY,
  ARTIST_SLUGS_QUERY,
  ARTISTS_QUERY,
  CREW_PHOTO_QUERY,
  EVENT_PAGE_QUERY,
  EVENTS_QUERY,
  FEATURED_PARTNERS_QUERY,
  GPX_ROUTE_QUERY,
  HEADLINERS_QUERY,
  HISTORY_ENTRIES_QUERY,
  HOME_PAGE_QUERY,
  INFO_BLOCKS_QUERY,
  MENU_QUERY,
  PARTNERS_QUERY,
  RECAP_QUERY,
  SITE_SETTINGS_QUERY,
  WINTERT_QUERY,
} from "./queries";
import type { EventPageSlug } from "./types";

/** `types` are the document types that, once published, make this read stale. */
const read = <Result>(
  query: string,
  types: string[],
  params: Record<string, string> = {},
) =>
  client.fetch<Result>(query, params, {
    // Hourly on top of the webhook, for reveal dates that pass by themselves.
    next: { tags: types, revalidate: 3600 },
  });

export const getSettings = (locale: Locale) =>
  read<SITE_SETTINGS_QUERY_RESULT>(SITE_SETTINGS_QUERY, ["siteSettings"], {
    locale,
  });

export const getHomePage = (locale: Locale) =>
  read<HOME_PAGE_QUERY_RESULT>(HOME_PAGE_QUERY, ["homePage"], { locale });

export const getCrewPhoto = async () =>
  (await read<CREW_PHOTO_QUERY_RESULT>(CREW_PHOTO_QUERY, ["homePage"]))
    ?.crewPhoto;

/** Null outside the off-season window, or while something is still missing. */
export const getRecap = async (home: HOME_PAGE_QUERY_RESULT) => {
  if (!home?.recapEnabled || !isRecapWindow()) return null;
  const recap = await read<RECAP_QUERY_RESULT>(RECAP_QUERY, ["homePage"]);
  return recap?.albumUrl && recap.photos?.length
    ? { albumUrl: recap.albumUrl, photos: recap.photos }
    : null;
};

export const getWintert = (locale: Locale) =>
  read<WINTERT_QUERY_RESULT>(WINTERT_QUERY, ["wintertEdition"], { locale });

export const getArtists = (edition: Edition) =>
  read<ARTISTS_QUERY_RESULT>(ARTISTS_QUERY, ["artist"], {
    editionStart: edition.start,
  });

/** The picked artists that are announced, topped up with the first announced. */
export const getHeadliners = async (edition: Edition) => {
  const { picked, firstAnnounced } = await read<HEADLINERS_QUERY_RESULT>(
    HEADLINERS_QUERY,
    ["homePage", "artist"],
    { editionStart: edition.start },
  );
  const byId = new Map(
    [...(picked ?? []), ...firstAnnounced].map((artist) => [
      artist._id,
      artist,
    ]),
  );
  return [...byId.values()].slice(0, 3);
};

export const getArtist = (locale: Locale, slug: string) =>
  read<ARTIST_QUERY_RESULT>(ARTIST_QUERY, ["artist"], { locale, slug });

export const getArtistSlugs = () =>
  read<ARTIST_SLUGS_QUERY_RESULT>(ARTIST_SLUGS_QUERY, ["artist"]);

export const getEvents = (locale: Locale) =>
  read<EVENTS_QUERY_RESULT>(EVENTS_QUERY, ["event"], { locale });

export const getEventPage = (locale: Locale, page: EventPageSlug) =>
  read<EVENT_PAGE_QUERY_RESULT>(EVENT_PAGE_QUERY, ["event"], { locale, page });

export const getGpxRoute = (page: EventPageSlug, key: string) =>
  read<GPX_ROUTE_QUERY_RESULT>(GPX_ROUTE_QUERY, ["event"], { page, key });

export const getMenu = (locale: Locale) =>
  read<MENU_QUERY_RESULT>(MENU_QUERY, ["menuItem"], { locale });

export const getPartners = () =>
  read<PARTNERS_QUERY_RESULT>(PARTNERS_QUERY, ["partner"]);

export const getFeaturedPartners = () =>
  read<FEATURED_PARTNERS_QUERY_RESULT>(FEATURED_PARTNERS_QUERY, ["partner"]);

export const getHistoryEntries = (locale: Locale) =>
  read<HISTORY_ENTRIES_QUERY_RESULT>(HISTORY_ENTRIES_QUERY, ["historyEntry"], {
    locale,
  });

export const getInfoBlocks = (locale: Locale) =>
  read<INFO_BLOCKS_QUERY_RESULT>(INFO_BLOCKS_QUERY, ["infoBlock"], { locale });
