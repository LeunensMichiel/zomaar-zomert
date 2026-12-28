import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { orderRankField } from "@sanity/orderable-document-list";
import { type ReactNode } from "react";
import { defineField, defineType } from "sanity";

import { dutch, type LocalizedEntry } from "../lib/localized";
import { imageField, localizedField, showWhen } from "./fields";

const LAYOUTS = [
  { title: "Tekst met een titel", value: "body" },
  { title: "Affiche met één groot woord", value: "poster" },
  { title: "Polaroid met een foto", value: "polaroid" },
  { title: "Kaart van de wei", value: "map" },
];

export const infoBlock = defineType({
  name: "infoBlock",
  title: "Praktische info",
  type: "document",
  icon: InfoOutlineIcon,
  groups: [
    { name: "content", title: "Inhoud", default: true },
    { name: "look", title: "Uitzicht" },
  ],
  fields: [
    defineField({
      name: "layout",
      title: "Soort blok",
      type: "string",
      group: "content",
      options: { list: LAYOUTS, layout: "radio" },
      initialValue: "body",
      validation: (rule) => rule.required(),
    }),
    localizedField({
      name: "title",
      title: "Titel",
      description: "Bij een affiche is dit de kleine tekst erboven.",
      group: "content",
      hidden: showWhen("layout", "body", "poster", "map"),
    }),
    localizedField({
      name: "display",
      title: "Groot woord",
      description: "Bv. “Gratis.”",
      group: "content",
      hidden: showWhen("layout", "poster"),
    }),
    localizedField({
      name: "content",
      title: "Tekst",
      kind: "SimpleBlockContent",
      group: "content",
      hidden: showWhen("layout", "body", "poster"),
    }),
    imageField({
      name: "photo",
      title: "Foto",
      group: "content",
      hidden: showWhen("layout", "polaroid"),
    }),
    localizedField({
      name: "photoCaption",
      title: "Onderschrift",
      group: "content",
      hidden: showWhen("layout", "polaroid"),
    }),
    defineField({
      name: "palette",
      title: "Kleur",
      type: "string",
      group: "look",
      options: {
        list: [
          { title: "Geel", value: "royal-yellow" },
          { title: "Blauw", value: "blue-cola" },
          { title: "Rood", value: "summer-red" },
          { title: "Roze", value: "bubblegum" },
          { title: "Lichtroze", value: "milkshake" },
        ],
        layout: "radio",
      },
      initialValue: "royal-yellow",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "width",
      title: "Breedte",
      description: "Op een gsm neemt elk blok de volle breedte.",
      type: "string",
      group: "look",
      options: {
        list: [
          { title: "Een derde", value: "narrow" },
          { title: "Twee derde", value: "wide" },
          { title: "Volle rij", value: "full" },
        ],
        layout: "radio",
      },
      initialValue: "narrow",
      validation: (rule) => rule.required(),
    }),
    orderRankField({ type: "infoBlock" }),
  ],
  preview: {
    select: {
      layout: "layout",
      title: "title",
      display: "display",
      photoCaption: "photoCaption",
      media: "photo",
    },
    prepare: (sel: {
      layout?: string;
      title?: LocalizedEntry[];
      display?: LocalizedEntry[];
      photoCaption?: LocalizedEntry[];
      media?: unknown;
    }) => ({
      title:
        dutch(sel.display) ??
        dutch(sel.title) ??
        dutch(sel.photoCaption) ??
        "(zonder titel)",
      subtitle: LAYOUTS.find(({ value }) => value === sel.layout)?.title,
      media: sel.media as ReactNode,
    }),
  },
});
