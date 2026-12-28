import { DiamondIcon } from "@sanity/icons/Diamond";
import { type ReactNode } from "react";
import { defineField, defineType } from "sanity";

import { imageField, urlField } from "./fields";

const TIERS = [
  { title: "1. Partner (grote kaart)", value: 1 },
  { title: "2. Premium", value: 2 },
  { title: "3. Plus", value: 3 },
  { title: "4. Basic", value: 4 },
];

export const partner = defineType({
  name: "partner",
  title: "Partners",
  type: "document",
  icon: DiamondIcon,
  fields: [
    defineField({
      name: "name",
      title: "Naam",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "active",
      title: "Doet mee dit jaar",
      description:
        "Zet uit in plaats van te verwijderen, dan blijft het logo bewaard.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "tier",
      title: "Formule",
      type: "number",
      options: { list: TIERS, layout: "radio" },
      validation: (rule) => rule.required().integer().min(1).max(4),
    }),
    imageField({
      name: "logo",
      title: "Logo",
      description:
        "Een wit logo met doorzichtige achtergrond, liefst svg. Zonder logo toont de site de naam.",
      hotspot: false,
    }),
    defineField({
      name: "logoSize",
      title: "Grootte van het logo",
      description:
        "Lijkt het logo kleiner of groter dan de rest? Stuur hier bij.",
      type: "string",
      options: {
        list: [
          { title: "Klein", value: "sm" },
          { title: "Gewoon", value: "md" },
          { title: "Groot", value: "lg" },
          { title: "Extra groot", value: "xl" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      initialValue: "md",
    }),
    urlField({
      name: "website",
      title: "Website",
      placeholder: "https://www.voorbeeld.be",
    }),
  ],
  preview: {
    select: { title: "name", media: "logo", tier: "tier", active: "active" },
    prepare: (sel: {
      title?: string;
      media?: unknown;
      tier?: number;
      active?: boolean;
    }) => ({
      title: sel.title,
      subtitle: [
        !sel.active && "Doet niet mee",
        TIERS.find(({ value }) => value === sel.tier)?.title,
      ]
        .filter(Boolean)
        .join(" · "),
      media: sel.media as ReactNode,
    }),
  },
  orderings: [
    {
      title: "Formule, dan naam",
      name: "tierName",
      by: [
        { field: "tier", direction: "asc" },
        { field: "name", direction: "asc" },
      ],
    },
  ],
});
