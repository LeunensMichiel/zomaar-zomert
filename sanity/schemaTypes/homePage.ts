import { HomeIcon } from "@sanity/icons/Home";
import { defineArrayMember, defineField, defineType } from "sanity";

import { dutch, type LocalizedEntry } from "../lib/localized";
import {
  imageField,
  imagesField,
  localizedField,
  showWhen,
  urlField,
} from "./fields";

const MAX_VIDEO_MB = 8;

export const homePage = defineType({
  name: "homePage",
  title: "Startpagina",
  type: "document",
  icon: HomeIcon,
  groups: [
    { name: "top", title: "Bovenaan", default: true },
    { name: "lineUp", title: "Line-up" },
    { name: "photos", title: "Foto's en aftermovie" },
    { name: "numbers", title: "Cijfers" },
    { name: "recap", title: "Terugblik" },
  ],
  fieldsets: [
    {
      name: "dayPhotos",
      title: "Foto per dag",
      description: "De drie kleine kaartjes onder de artiesten.",
      options: { columns: 3 },
    },
    {
      name: "heroVideo",
      title: "Achtergrondvideo",
      description: "Leeg? Dan speelt de standaardvideo.",
      options: { collapsible: true, collapsed: true },
    },
  ],
  fields: [
    defineField({
      name: "marqueeItems",
      title: "Lopende band",
      description:
        "De gele band onder de grote foto. Hou het bij een paar woorden per stuk.",
      type: "array",
      group: "top",
      of: [
        defineArrayMember({
          type: "object",
          name: "marqueeItem",
          title: "Tekst",
          fields: [
            localizedField({ name: "text", title: "Tekst", required: true }),
          ],
          preview: {
            select: { text: "text" },
            prepare: (sel: { text?: LocalizedEntry[] }) => ({
              title: dutch(sel.text),
            }),
          },
        }),
      ],
    }),
    defineField({
      name: "heroVideo",
      title: "Video (mp4)",
      description: `Kort, zonder geluid en hoogstens ${MAX_VIDEO_MB} MB: elke bezoeker laadt hem.`,
      type: "file",
      group: "top",
      fieldset: "heroVideo",
      options: { accept: "video/mp4" },
      validation: (rule) =>
        rule.custom(async (file, { getClient }) => {
          const ref = file?.asset?._ref;
          if (!ref) return true;
          const size = await getClient({
            apiVersion: "2026-05-13",
          }).fetch<number | null>("*[_id == $ref][0].size", { ref });
          return (
            (size ?? 0) <= MAX_VIDEO_MB * 1024 * 1024 ||
            `Deze video is te groot. Maak hem kleiner dan ${MAX_VIDEO_MB} MB.`
          );
        }),
    }),
    imageField({
      name: "heroPoster",
      title: "Foto tot de video start",
      group: "top",
      fieldset: "heroVideo",
    }),

    defineField({
      name: "headliners",
      title: "Uitgelichte artiesten",
      description:
        "Kies er drie. Wie nog niet aangekondigd is, blijft geheim: tot dan vult de site aan met de eerst aangekondigde artiesten.",
      type: "array",
      group: "lineUp",
      of: [defineArrayMember({ type: "reference", to: [{ type: "artist" }] })],
      validation: (rule) => rule.max(3).unique(),
    }),
    imageField({
      name: "fridayPhoto",
      title: "Vrijdag",
      group: "lineUp",
      fieldset: "dayPhotos",
    }),
    imageField({
      name: "saturdayPhoto",
      title: "Zaterdag",
      group: "lineUp",
      fieldset: "dayPhotos",
    }),
    imageField({
      name: "sundayPhoto",
      title: "Zondag",
      group: "lineUp",
      fieldset: "dayPhotos",
    }),

    imagesField({
      name: "slideshow",
      title: "Bewegende fotoband",
      description:
        "Hoogstens 24 foto's. Elke bezoeker krijgt er een willekeurige greep uit te zien.",
      group: "photos",
      max: 24,
    }),
    imageField({
      name: "crewPhoto",
      title: "Foto van de ploeg",
      description: "Staat ook onderaan “Ons verhaal”.",
      group: "photos",
    }),
    urlField({
      name: "aftermovieUrl",
      title: "Aftermovie op YouTube",
      description: "Leeg? Dan valt het videoblok weg.",
      placeholder: "https://www.youtube.com/watch?v=…",
      group: "photos",
    }),

    defineField({
      name: "numbers",
      title: "Cijfers",
      description: "De vier grote kaarten met een getal.",
      type: "array",
      group: "numbers",
      of: [
        defineArrayMember({
          type: "object",
          name: "stat",
          title: "Cijfer",
          fields: [
            defineField({
              name: "value",
              title: "Getal",
              placeholder: "5K+",
              type: "string",
              validation: (rule) => rule.required().max(5),
            }),
            localizedField({ name: "label", title: "Woord", required: true }),
          ],
          preview: {
            select: { title: "value", label: "label" },
            prepare: (sel: { title?: string; label?: LocalizedEntry[] }) => ({
              title: sel.title,
              subtitle: dutch(sel.label),
            }),
          },
        }),
      ],
      validation: (rule) => rule.max(4),
    }),

    defineField({
      name: "recapEnabled",
      title: "Toon de terugblik",
      description:
        "“Dit was Zomaar Zomert”, met foto's van de voorbije editie. Verschijnt enkel tussen het festival en 1 maart.",
      type: "boolean",
      group: "recap",
      initialValue: false,
    }),
    urlField({
      name: "recapAlbumUrl",
      title: "Link naar het fotoalbum",
      placeholder: "https://www.facebook.com/media/set/…",
      group: "recap",
      hidden: showWhen("recapEnabled", true),
    }),
    imagesField({
      name: "recapPhotos",
      title: "Foto's",
      description: "Tussen 5 en 12 foto's werkt het best.",
      group: "recap",
      hidden: showWhen("recapEnabled", true),
      max: 12,
    }),
  ],
  preview: { prepare: () => ({ title: "Startpagina" }) },
});
