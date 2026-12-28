import { ClockIcon } from "@sanity/icons/Clock";
import { orderRankField } from "@sanity/orderable-document-list";
import { type ReactNode } from "react";
import { defineArrayMember, defineField, defineType } from "sanity";

import { dutch, type LocalizedEntry } from "../lib/localized";
import { imageField, localizedField, showWhen } from "./fields";

const IMAGE_KINDS = [
  { title: "Polaroid", value: "polaroid" },
  { title: "Affiche (staand)", value: "affiche" },
  { title: "Gewone foto", value: "normal" },
];

export const historyEntry = defineType({
  name: "historyEntry",
  title: "Ons verhaal",
  type: "document",
  icon: ClockIcon,
  fields: [
    defineField({
      name: "year",
      title: "Jaar",
      placeholder: "1998",
      type: "string",
      validation: (rule) => rule.required(),
    }),
    localizedField({
      name: "label",
      title: "Titel op de sticker",
      required: true,
    }),
    localizedField({
      name: "body",
      title: "Tekst",
      kind: "Text",
      required: true,
    }),
    defineField({
      name: "images",
      title: "Foto's",
      type: "array",
      of: [
        defineArrayMember({
          type: "object",
          name: "historyImage",
          title: "Foto",
          fields: [
            imageField({ name: "photo", title: "Foto", required: true }),
            defineField({
              name: "kind",
              title: "Stijl",
              type: "string",
              options: {
                list: IMAGE_KINDS,
                layout: "radio",
                direction: "horizontal",
              },
              initialValue: "polaroid",
              validation: (rule) => rule.required(),
            }),
            localizedField({
              name: "tag",
              title: "Sticker in de hoek",
              description: "Bv. “Eerste editie '98”. Mag leeg.",
              hidden: showWhen("kind", "polaroid", "affiche"),
            }),
            localizedField({
              name: "caption",
              title: "Onderschrift",
              hidden: showWhen("kind", "normal"),
            }),
          ],
          preview: {
            select: {
              kind: "kind",
              tag: "tag",
              caption: "caption",
              media: "photo",
            },
            prepare: (sel: {
              kind?: string;
              tag?: LocalizedEntry[];
              caption?: LocalizedEntry[];
              media?: unknown;
            }) => {
              const kind = IMAGE_KINDS.find(
                ({ value }) => value === sel.kind,
              )?.title;
              return {
                title:
                  dutch(sel.kind === "normal" ? sel.caption : sel.tag) ?? kind,
                subtitle: kind,
                media: sel.media as ReactNode,
              };
            },
          },
        }),
      ],
    }),
    orderRankField({ type: "historyEntry" }),
  ],
  preview: {
    select: { title: "year", label: "label", media: "images.0.photo" },
    prepare: (sel: {
      title?: string;
      label?: LocalizedEntry[];
      media?: unknown;
    }) => ({
      title: sel.title,
      subtitle: dutch(sel.label),
      media: sel.media as ReactNode,
    }),
  },
});
