import { UsersIcon } from "@sanity/icons/Users";
import { type ReactNode } from "react";
import { defineArrayMember, defineField, defineType } from "sanity";

import { formatTimeRange } from "../../lib/time";
import {
  dayField,
  FESTIVAL_DAY_TITLES,
  imageField,
  momentField,
  socialsField,
  timeField,
} from "./fields";

type SetPreview = {
  day?: keyof typeof FESTIVAL_DAY_TITLES;
  start?: string;
  end?: string;
};

const describeSet = ({ day, start, end }: SetPreview) =>
  [day && FESTIVAL_DAY_TITLES[day], formatTimeRange(start, end)]
    .filter(Boolean)
    .join(" ");

export const artist = defineType({
  name: "artist",
  title: "Artiesten",
  type: "document",
  icon: UsersIcon,
  groups: [
    { name: "practical", title: "Praktisch", default: true },
    { name: "about", title: "Bio en links" },
  ],
  fields: [
    defineField({
      name: "name",
      title: "Naam",
      type: "string",
      group: "practical",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Webadres",
      description:
        "Klik op “Genereer”. Pas het daarna niet meer aan, anders werken gedeelde links niet meer.",
      type: "slug",
      group: "practical",
      options: { source: "name", maxLength: 96 },
      validation: (rule) => rule.required(),
    }),
    momentField({
      name: "showFrom",
      title: "Aankondigen op",
      description:
        "Tot dan staat de artiest niet op de site. Reken na dit moment op maximaal een uur voor alles bijgewerkt is.",
      group: "practical",
      required: true,
      perEdition: true,
    }),
    defineField({
      name: "sets",
      title: "Wanneer spelen ze?",
      description: "Speelt een act op twee dagen, voeg dan twee keer iets toe.",
      type: "array",
      group: "practical",
      validation: (rule) => rule.required().min(1),
      of: [
        defineArrayMember({
          type: "object",
          name: "set",
          title: "Optreden",
          fieldsets: [{ name: "time", title: "Uren", options: { columns: 2 } }],
          fields: [
            dayField({
              description:
                "Begint het na middernacht? Kies dan de dag waarop de avond begon.",
            }),
            timeField({
              name: "start",
              title: "Van",
              placeholder: "21:30",
              fieldset: "time",
            }),
            timeField({
              name: "end",
              title: "Tot",
              placeholder: "23:00",
              fieldset: "time",
            }),
          ],
          preview: {
            select: { day: "day", start: "start", end: "end" },
            prepare: (set: SetPreview) => ({ title: describeSet(set) }),
          },
        }),
      ],
    }),
    imageField({
      name: "image",
      title: "Foto",
      description:
        "Liefst staand. Klik op het bijsnijd-icoon en zet de cirkel op het gezicht, dan snijdt de site nooit iemands hoofd af.",
      group: "practical",
    }),
    defineField({
      name: "bio",
      title: "Bio",
      description:
        "Met het plusje voeg je een YouTube- of SoundCloud-speler toe.",
      type: "internationalizedArrayArtistBlockContent",
      group: "about",
    }),
    socialsField({ title: "Links", group: "about" }),
  ],
  preview: {
    select: {
      title: "name",
      media: "image",
      sets: "sets",
      showFrom: "showFrom",
    },
    prepare: (sel: {
      title?: string;
      media?: unknown;
      sets?: SetPreview[];
      showFrom?: string;
    }) => {
      const isSecret = !!sel.showFrom && new Date(sel.showFrom) > new Date();
      return {
        title: sel.title,
        subtitle: [
          isSecret &&
            `Nog geheim tot ${new Date(sel.showFrom ?? "").toLocaleDateString("nl-BE")}`,
          ...(sel.sets ?? []).map(describeSet),
        ]
          .filter(Boolean)
          .join(" · "),
        media: sel.media as ReactNode,
      };
    },
  },
  orderings: [
    {
      title: "Datum van aankondiging",
      name: "showFromAsc",
      by: [{ field: "showFrom", direction: "asc" }],
    },
    {
      title: "Naam",
      name: "nameAsc",
      by: [{ field: "name", direction: "asc" }],
    },
  ],
});
