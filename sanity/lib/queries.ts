import { defineQuery } from "next-sanity";

// Types come from `yarn typegen`, which only follows helpers that are called
// with literal strings.

const imageFields = /* groq */ `
  "url": asset->url,
  "alt": coalesce(alt, asset->altText, ""),
  "lqip": asset->metadata.lqip,
  "width": asset->metadata.dimensions.width,
  "height": asset->metadata.dimensions.height,
  "hotspot": hotspot { x, y },
  "crop": crop { top, bottom, left, right }
`;

const image = (field: string) => /* groq */ `${field} { ${imageFields} }`;

const localizedFlat = (field: string) => /* groq */ `
  coalesce(
    ${field}[language == $locale][0].value,
    ${field}[language == "en"][0].value,
    ${field}[language == "nl"][0].value,
    ""
  )
`;

const localizedFlatArray = (field: string) => /* groq */ `
  coalesce(
    ${field}[language == $locale][0].value,
    ${field}[language == "en"][0].value,
    ${field}[language == "nl"][0].value,
    []
  )
`;

const partnerFields = /* groq */ `
  _id,
  name,
  tier,
  logoSize,
  website,
  "logo": ${image("logo")}
`;

export const PARTNERS_QUERY = defineQuery(/* groq */ `
  *[_type == "partner" && active == true] | order(tier asc, name asc) {
    ${partnerFields}
  }
`);

export const FEATURED_PARTNERS_QUERY = defineQuery(/* groq */ `
  *[_type == "partner" && active == true && defined(logo.asset)]
    | order(tier asc, name asc) [0...8] {
    ${partnerFields}
  }
`);

const artistCardFields = /* groq */ `
  _id,
  name,
  "slug": slug.current,
  "sets": sets[]{ "key": _key, day, start, end },
  "image": ${image("image")}
`;

export const ARTISTS_QUERY = defineQuery(/* groq */ `
  *[_type == "artist"
    && showFrom <= now()
    && showFrom >= $editionStart
  ] | order(showFrom asc) {
    ${artistCardFields}
  }
`);

export const HEADLINERS_QUERY = defineQuery(/* groq */ `
  {
    "picked": *[_id == "homePage"][0].headliners[
      @->showFrom <= now() && @->showFrom >= $editionStart
    ]-> {
      ${artistCardFields}
    },
    "firstAnnounced": *[_type == "artist"
      && showFrom <= now()
      && showFrom >= $editionStart
    ] | order(showFrom asc) [0...3] {
      ${artistCardFields}
    }
  }
`);

export const ARTIST_QUERY = defineQuery(/* groq */ `
  *[_type == "artist" && slug.current == $slug && showFrom <= now()]
    | order(showFrom desc) [0] {
    ${artistCardFields},
    showFrom,
    "socials": socials[]{ network, url },
    "bio": ${localizedFlatArray("bio")}
  }
`);

export const ARTIST_SLUGS_QUERY = defineQuery(/* groq */ `
  *[_type == "artist" && defined(slug.current) && showFrom <= now()] {
    "slug": slug.current,
    _updatedAt
  }
`);

const eventGateFields = /* groq */ `
  day,
  startTime,
  endTime,
  detailsVisibleFrom,
  hasSignup,
  signupUrl,
  signupOpensFrom,
  fullSince
`;

export const EVENTS_QUERY = defineQuery(/* groq */ `
  *[_type == "event"] | order(orderRank asc) {
    _id,
    ${eventGateFields},
    showOnHome,
    detailPage,
    "name": ${localizedFlat("name")},
    "price": ${localizedFlat("price")},
    "photo": ${image("photo")},
    "teaser": ${localizedFlat("teaser")},
    "summary": ${localizedFlat("summary")},
    "description": ${localizedFlat("description")}
  }
`);

export const EVENT_PAGE_QUERY = defineQuery(/* groq */ `
  *[_type == "event" && detailPage == $page][0] {
    ${eventGateFields},
    "name": ${localizedFlat("name")},
    "photo": ${image("photo")},
    "heroImage": ${image("heroImage")},
    "intro": ${localizedFlat("intro")},
    "facts": facts[] {
      "key": _key,
      icon,
      "label": ${localizedFlat("label")},
      "value": ${localizedFlat("value")}
    },
    "tracks": tracks[] {
      "key": _key,
      "name": ${localizedFlat("name")},
      "distance": ${localizedFlat("distance")},
      "wayfinding": ${localizedFlat("wayfinding")},
      "body": ${localizedFlat("body")}
    },
    "sections": sections[] {
      "key": _key,
      "title": ${localizedFlat("title")},
      "body": ${localizedFlat("body")}
    },
    "practicalNote": ${localizedFlat("practicalNote")},
    "gallery": gallery[defined(asset)] { "key": _key, ${imageFields} },
    gpxVisibleFrom,
    gpxVisibleUntil,
    "gpxRoutes": gpxRoutes[defined(file.asset) || defined(stravaUrl)] {
      "key": _key,
      "title": ${localizedFlat("title")},
      "filename": file.asset->originalFilename,
      "size": file.asset->size,
      "hasFile": defined(file.asset),
      stravaUrl
    }
  }
`);

export const GPX_ROUTE_QUERY = defineQuery(/* groq */ `
  *[_type == "event" && detailPage == $page][0] {
    gpxVisibleFrom,
    gpxVisibleUntil,
    "file": gpxRoutes[_key == $key][0].file.asset-> { url, originalFilename }
  }
`);

export const MENU_QUERY = defineQuery(/* groq */ `
  *[_type == "menuItem" && enabled != false]
    | order(category asc, orderRank asc) {
    _id,
    category,
    subCategory,
    price,
    "image": ${image("image")},
    "name": ${localizedFlat("name")},
    "description": ${localizedFlat("description")}
  }
`);

export const HOME_PAGE_QUERY = defineQuery(/* groq */ `
  *[_id == "homePage"][0] {
    "marquee": marqueeItems[] { "text": ${localizedFlat("text")} }.text,
    "heroVideo": heroVideo.asset->url,
    "heroPoster": ${image("heroPoster")},
    "fridayPhoto": ${image("fridayPhoto")},
    "saturdayPhoto": ${image("saturdayPhoto")},
    "sundayPhoto": ${image("sundayPhoto")},
    "slideshow": slideshow[defined(asset)] { "key": _key, ${imageFields} },
    "crewPhoto": ${image("crewPhoto")},
    aftermovieUrl,
    "numbers": numbers[] {
      "key": _key,
      value,
      "label": ${localizedFlat("label")}
    },
    recapEnabled
  }
`);

export const CREW_PHOTO_QUERY = defineQuery(/* groq */ `
  *[_id == "homePage"][0] { "crewPhoto": ${image("crewPhoto")} }
`);

export const RECAP_QUERY = defineQuery(/* groq */ `
  *[_id == "homePage"][0] {
    "albumUrl": recapAlbumUrl,
    "photos": recapPhotos[defined(asset)] { "key": _key, ${imageFields} }
  }
`);

export const SITE_SETTINGS_QUERY = defineQuery(/* groq */ `
  *[_id == "siteSettings"][0] {
    contactEmail,
    "contactAddress": ${localizedFlat("contactAddress")},
    "socials": socials[] { network, url }
  }
`);

export const WINTERT_QUERY = defineQuery(/* groq */ `
  *[_id == "wintertEdition" && defined(startsAt) && defined(endsAt)][0] {
    startsAt,
    endsAt,
    venue,
    town,
    acts,
    showOnHome,
    "pitchTitle": ${localizedFlat("pitchTitle")},
    "pitchPunchline": ${localizedFlat("pitchPunchline")},
    "pitchBody": ${localizedFlat("pitchBody")},
    "barTitle": ${localizedFlat("barTitle")},
    "barBody": ${localizedFlat("barBody")},
    "foodTitle": ${localizedFlat("foodTitle")},
    "foodBody": ${localizedFlat("foodBody")},
    "photos": photos[defined(asset)] {
      "key": _key,
      ${imageFields},
      "alt": ${localizedFlat("alt")}
    }
  }
`);

export const HISTORY_ENTRIES_QUERY = defineQuery(/* groq */ `
  *[_type == "historyEntry"] | order(orderRank asc) {
    _id,
    year,
    "label": ${localizedFlat("label")},
    "body": ${localizedFlat("body")},
    "images": images[defined(photo.asset)] {
      "key": _key,
      "photo": ${image("photo")},
      kind,
      "tag": ${localizedFlat("tag")},
      "caption": ${localizedFlat("caption")}
    }
  }
`);

export const INFO_BLOCKS_QUERY = defineQuery(/* groq */ `
  *[_type == "infoBlock"] | order(orderRank asc) {
    _id,
    layout,
    palette,
    width,
    "title": ${localizedFlat("title")},
    "display": ${localizedFlat("display")},
    "content": ${localizedFlatArray("content")},
    "photo": ${image("photo")},
    "photoCaption": ${localizedFlat("photoCaption")}
  }
`);
