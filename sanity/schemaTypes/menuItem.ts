import { IceCreamIcon } from "@sanity/icons/IceCream";
import { orderRankField } from "@sanity/orderable-document-list";
import { type ReactNode } from "react";
import { defineField, defineType } from "sanity";

import { MENU_SUB_CATEGORIES, type MenuCategory } from "../../lib/menu";
import { SubCategoryInput } from "../components/sub-category-input";
import { dutch, type LocalizedEntry } from "../lib/localized";
import { imageField, localizedField } from "./fields";

const SUB_CATEGORY_TITLES = {
  water: "Water",
  "soft-drinks": "Frisdrank",
  beers: "Bier",
  wines: "Wijn",
  "cocktails-spirits": "Cocktails en sterke drank",
  meals: "Eten",
  snacks: "Snacks",
};

export const menuItem = defineType({
  name: "menuItem",
  title: "Menu",
  type: "document",
  icon: IceCreamIcon,
  fields: [
    localizedField({ name: "name", title: "Naam", required: true }),
    defineField({
      name: "enabled",
      title: "Staat op het menu",
      description: "Zet uit om iets tijdelijk te verbergen.",
      type: "boolean",
      initialValue: true,
    }),
    defineField({
      name: "category",
      title: "Drank of eten",
      type: "string",
      options: {
        list: [
          { title: "Drank", value: "Drinks" },
          { title: "Eten", value: "Food" },
        ],
        layout: "radio",
        direction: "horizontal",
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "subCategory",
      title: "Soort",
      type: "string",
      options: {
        list: Object.entries(SUB_CATEGORY_TITLES).map(([value, title]) => ({
          title,
          value,
        })),
      },
      components: { input: SubCategoryInput },
      hidden: ({ document }) => !document?.category,
      validation: (rule) =>
        rule.required().custom((value, { document }) => {
          const category = document?.category as MenuCategory | undefined;
          const allowed: readonly string[] = category
            ? MENU_SUB_CATEGORIES[category]
            : [];
          return (
            !value ||
            allowed.includes(value) ||
            "Deze soort past niet bij drank of eten hierboven."
          );
        }),
    }),
    defineField({
      name: "price",
      title: "Prijs in bonnen",
      description: "Halve bonnen kan ook, bv. 1,5.",
      placeholder: "2",
      type: "number",
      validation: (rule) => rule.required().min(0),
    }),
    imageField({ name: "image", title: "Foto" }),
    localizedField({
      name: "description",
      title: "Beschrijving",
      description: "Eén korte zin. Op de site passen twee regels.",
      kind: "Text",
    }),
    orderRankField({ type: "menuItem" }),
  ],
  preview: {
    select: {
      name: "name",
      media: "image",
      subCategory: "subCategory",
      price: "price",
      enabled: "enabled",
    },
    prepare: (sel: {
      name?: LocalizedEntry[];
      media?: unknown;
      subCategory?: keyof typeof SUB_CATEGORY_TITLES;
      price?: number;
      enabled?: boolean;
    }) => ({
      title: dutch(sel.name),
      subtitle: [
        sel.enabled === false && "Verborgen",
        sel.subCategory && SUB_CATEGORY_TITLES[sel.subCategory],
        sel.price !== undefined &&
          `${String(sel.price)} ${sel.price === 1 ? "bon" : "bonnen"}`,
      ]
        .filter(Boolean)
        .join(" · "),
      media: sel.media as ReactNode,
    }),
  },
});
