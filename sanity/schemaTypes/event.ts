import { CalendarIcon } from "@sanity/icons/Calendar";
import { orderRankField } from "@sanity/orderable-document-list";
import { type ReactNode } from "react";
import { type ConditionalProperty, defineField, defineType } from "sanity";

import { dutch, type LocalizedEntry } from "../lib/localized";
import {
  dayField,
  FESTIVAL_DAY_TITLES,
  imageField,
  imagesField,
  localizedField,
  momentField,
  showWhen,
  timeField,
  urlField,
} from "./fields";

const withoutOwnPage: ConditionalProperty = ({ document }) =>
  !document?.detailPage;

export const event = defineType({
  name: "event",
  title: "Randactiviteiten",
  type: "document",
  icon: CalendarIcon,
  groups: [
    { name: "practical", title: "Praktisch", default: true },
    { name: "texts", title: "Teksten" },
    { name: "signup", title: "Inschrijven" },
    { name: "page", title: "Eigen pagina", hidden: withoutOwnPage },
    { name: "downloads", title: "Routes", hidden: withoutOwnPage },
  ],
  fieldsets: [
    { name: "time", title: "Uren", options: { columns: 2 } },
    { name: "period", title: "Wanneer zichtbaar", options: { columns: 2 } },
  ],
  fields: [
    localizedField({
      name: "name",
      title: "Naam",
      group: "practical",
      required: true,
    }),
    dayField({ group: "practical" }),
    timeField({
      name: "startTime",
      title: "Van",
      placeholder: "12:30",
      group: "practical",
      fieldset: "time",
    }),
    timeField({
      name: "endTime",
      title: "Tot (mag leeg)",
      placeholder: "15:00",
      group: "practical",
      fieldset: "time",
    }),
    localizedField({
      name: "price",
      title: "Prijs",
      description: "Zoals het op de site moet staan, bv. “€10 per ploeg”.",
      group: "practical",
    }),
    imageField({
      name: "photo",
      title: "Foto",
      description:
        "Staat op de kaartjes op de startpagina en in de line-up. Klik op het bijsnijd-icoon en zet de cirkel op het onderwerp.",
      group: "practical",
      required: true,
    }),
    momentField({
      name: "detailsVisibleFrom",
      title: "Toon de details vanaf",
      description:
        "Vul dit in zodra uren en prijs van dit jaar kloppen. Tot dan toont de site “info volgt” en staat de activiteit niet in de line-up. Elk jaar opnieuw in te vullen.",
      group: "practical",
      perEdition: true,
    }),
    defineField({
      name: "showOnHome",
      title: "Toon op de startpagina",
      type: "boolean",
      group: "practical",
      initialValue: false,
      hidden: ({ document }) => !!document?.detailPage,
    }),
    defineField({
      name: "detailPage",
      title: "Eigen pagina",
      description: "Vast ingesteld door de webbouwer.",
      type: "string",
      options: {
        list: [
          { title: "zomaarzomert.be/bike", value: "bike" },
          { title: "zomaarzomert.be/run", value: "run" },
        ],
      },
      group: "practical",
      readOnly: true,
      hidden: withoutOwnPage,
    }),

    localizedField({
      name: "teaser",
      title: "Tekst zolang de details niet vastliggen",
      description:
        "Zonder uren of prijzen. “Uren en prijzen volgen nog” zet de site er zelf bij.",
      kind: "Text",
      group: "texts",
      required: true,
    }),
    localizedField({
      name: "summary",
      title: "Korte tekst voor de startpagina",
      description: "Eén of twee zinnen.",
      kind: "Text",
      group: "texts",
    }),
    localizedField({
      name: "description",
      title: "Tekst voor de infopagina",
      description:
        "Dag, uur en prijs staan er automatisch boven, die hoef je niet te herhalen.",
      kind: "Text",
      group: "texts",
    }),

    defineField({
      name: "hasSignup",
      title: "Vooraf inschrijven via een formulier",
      description: "Zet uit als inschrijven enkel ter plaatse kan.",
      type: "boolean",
      group: "signup",
      initialValue: false,
    }),
    urlField({
      name: "signupUrl",
      title: "Link naar het formulier",
      placeholder: "https://forms.gle/…",
      group: "signup",
      hidden: showWhen("hasSignup", true),
    }),
    momentField({
      name: "signupOpensFrom",
      title: "Inschrijven kan vanaf",
      description:
        "Tot dan toont de knop “Binnenkort”. Na de dag zelf sluit ze vanzelf. Elk jaar opnieuw in te vullen.",
      group: "signup",
      hidden: showWhen("hasSignup", true),
      perEdition: true,
    }),
    momentField({
      name: "fullSince",
      title: "Volzet sinds",
      description:
        "Vul in wanneer het vol zat. De knop toont dan “Volzet”. Volgend jaar telt dit niet meer mee, dus je moet het niet leegmaken.",
      group: "signup",
      hidden: showWhen("hasSignup", true),
      perEdition: true,
    }),

    imageField({
      name: "heroImage",
      title: "Grote foto bovenaan",
      description: "Leeg? Dan staat de gewone foto er.",
      group: "page",
      hidden: withoutOwnPage,
    }),
    localizedField({
      name: "intro",
      title: "Inleiding",
      kind: "Text",
      group: "page",
      hidden: withoutOwnPage,
    }),
    defineField({
      name: "facts",
      title: "In één oogopslag",
      description: "De gekleurde vakjes met afstand, uur, prijs en plaats.",
      type: "array",
      group: "page",
      hidden: withoutOwnPage,
      of: [
        {
          type: "object",
          name: "fact",
          title: "Weetje",
          fields: [
            defineField({
              name: "icon",
              title: "Icoon",
              type: "string",
              options: {
                list: [
                  { title: "Afstand", value: "distance" },
                  { title: "Klok", value: "clock" },
                  { title: "Plaats", value: "location" },
                  { title: "Prijs", value: "euro" },
                  { title: "Info", value: "info" },
                ],
                layout: "radio",
                direction: "horizontal",
              },
              initialValue: "info",
              validation: (rule) => rule.required(),
            }),
            localizedField({ name: "label", title: "Titel", required: true }),
            localizedField({ name: "value", title: "Tekst", required: true }),
          ],
          preview: {
            select: { label: "label", value: "value" },
            prepare: (sel: {
              label?: LocalizedEntry[];
              value?: LocalizedEntry[];
            }) => ({ title: dutch(sel.label), subtitle: dutch(sel.value) }),
          },
        },
      ],
    }),
    defineField({
      name: "tracks",
      title: "Parcours",
      description: "Eén kaart per afstand of discipline.",
      type: "array",
      group: "page",
      hidden: withoutOwnPage,
      of: [
        {
          type: "object",
          name: "track",
          title: "Parcours",
          fields: [
            localizedField({ name: "name", title: "Naam", required: true }),
            localizedField({
              name: "distance",
              title: "Afstand",
              description: "Bv. “35 of 50 km”.",
            }),
            localizedField({
              name: "wayfinding",
              title: "Hoe vind je de weg?",
              description: "Bv. “Volg de pijlen”. Mag leeg.",
            }),
            localizedField({ name: "body", title: "Tekst", kind: "Text" }),
          ],
          preview: {
            select: { name: "name", distance: "distance" },
            prepare: (sel: {
              name?: LocalizedEntry[];
              distance?: LocalizedEntry[];
            }) => ({ title: dutch(sel.name), subtitle: dutch(sel.distance) }),
          },
        },
      ],
    }),
    defineField({
      name: "sections",
      title: "Extra tekstblokken",
      type: "array",
      group: "page",
      hidden: withoutOwnPage,
      of: [
        {
          type: "object",
          name: "section",
          title: "Tekstblok",
          fields: [
            localizedField({ name: "title", title: "Titel", required: true }),
            localizedField({ name: "body", title: "Tekst", kind: "Text" }),
          ],
          preview: {
            select: { title: "title" },
            prepare: (sel: { title?: LocalizedEntry[] }) => ({
              title: dutch(sel.title),
            }),
          },
        },
      ],
    }),
    localizedField({
      name: "practicalNote",
      title: "Praktisch",
      description: "Bv. douches, betalen, nummers ophalen.",
      kind: "Text",
      group: "page",
      hidden: withoutOwnPage,
    }),
    imagesField({
      name: "gallery",
      title: "Sfeerfoto's onderaan",
      group: "page",
      hidden: withoutOwnPage,
    }),

    momentField({
      name: "gpxVisibleFrom",
      title: "Vanaf",
      group: "downloads",
      fieldset: "period",
      hidden: withoutOwnPage,
      perEdition: true,
    }),
    momentField({
      name: "gpxVisibleUntil",
      title: "Tot (mag leeg)",
      group: "downloads",
      fieldset: "period",
      hidden: withoutOwnPage,
    }),
    defineField({
      name: "gpxRoutes",
      title: "Routes",
      description: "Per route een gpx-bestand, een Strava-link, of allebei.",
      type: "array",
      group: "downloads",
      hidden: withoutOwnPage,
      validation: (rule) =>
        rule
          .custom((routes, { document }) =>
            Array.isArray(routes) &&
            routes.length > 0 &&
            !document?.gpxVisibleFrom
              ? "Vul “Vanaf” in, anders blijven de routes verborgen."
              : true,
          )
          .warning(),
      of: [
        {
          type: "object",
          name: "gpxRoute",
          title: "Route",
          validation: (rule) =>
            rule.custom((route) => {
              const { file, stravaUrl } = (route ?? {}) as {
                file?: { asset?: unknown };
                stravaUrl?: string;
              };
              return (
                !!file?.asset ||
                !!stravaUrl ||
                "Voeg een gpx-bestand of een Strava-link toe."
              );
            }),
          fields: [
            localizedField({
              name: "title",
              title: "Naam",
              description: "Bv. “Mountainbike · 50 km”.",
              required: true,
            }),
            defineField({
              name: "file",
              title: "Gpx-bestand",
              type: "file",
              options: { accept: ".gpx,application/gpx+xml" },
            }),
            urlField({
              name: "stravaUrl",
              title: "Strava-link",
              placeholder: "https://www.strava.com/routes/1234",
            }),
          ],
          preview: {
            select: {
              title: "title",
              filename: "file.asset.originalFilename",
              stravaUrl: "stravaUrl",
            },
            prepare: (sel: {
              title?: LocalizedEntry[];
              filename?: string;
              stravaUrl?: string;
            }) => ({
              title: dutch(sel.title),
              subtitle: sel.filename ?? sel.stravaUrl,
            }),
          },
        },
      ],
    }),
    orderRankField({ type: "event" }),
  ],
  preview: {
    select: {
      name: "name",
      day: "day",
      startTime: "startTime",
      media: "photo",
      detailsVisibleFrom: "detailsVisibleFrom",
    },
    prepare: (sel: {
      name?: LocalizedEntry[];
      day?: keyof typeof FESTIVAL_DAY_TITLES;
      startTime?: string;
      media?: unknown;
      detailsVisibleFrom?: string;
    }) => ({
      title: dutch(sel.name),
      subtitle: [sel.day && FESTIVAL_DAY_TITLES[sel.day], sel.startTime]
        .filter(Boolean)
        .join(" · "),
      media: sel.media as ReactNode,
    }),
  },
});
