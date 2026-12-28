"use client";

/**
 * This configuration is used for the Sanity Studio that’s mounted on the `/studio` route
 */

import { nlNLLocale } from "@sanity/locale-nl-nl";
import { visionTool } from "@sanity/vision";
import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { internationalizedArray } from "sanity-plugin-internationalized-array";
import { media } from "sanity-plugin-media";

import { apiVersion, dataset, projectId } from "./sanity/env";
import { LANGUAGES } from "./sanity/lib/localized";
import { schemaTypes } from "./sanity/schemaTypes";
import { SINGLETONS } from "./sanity/singletons";
import { structure } from "./sanity/structure";
import { MENU_TEMPLATES } from "./sanity/templates";

export default defineConfig({
  title: "Zomaar Zomert",
  basePath: "/studio",
  projectId,
  dataset,
  schema: {
    types: schemaTypes,
    // Every new menu item starts as a drink or a dish, never without a category.
    templates: (templates) => [
      ...templates.filter(({ id }) => id !== "menuItem"),
      ...MENU_TEMPLATES,
    ],
  },
  document: { singletons: SINGLETONS },
  i18n: {
    // The Studio opens in the last one of the list.
    locales: (locales) =>
      locales.toSorted(
        (a, b) => Number(a.id === "nl-NL") - Number(b.id === "nl-NL"),
      ),
  },
  plugins: [
    structureTool({ structure, title: "Inhoud" }),
    media(),
    internationalizedArray({
      languages: LANGUAGES,
      defaultLanguages: LANGUAGES.map(({ id }) => id),
      // Without these two, opening a document already leaves a draft behind.
      allowRemovingDefaultLanguages: true,
      restoreOrder: false,
      languageDisplay: "titleOnly",
      fieldTypes: [
        "string",
        "text",
        "simpleBlockContent",
        "artistBlockContent",
      ],
    }),
    nlNLLocale(),
    ...(process.env.NODE_ENV === "development"
      ? [visionTool({ defaultApiVersion: apiVersion })]
      : []),
  ],
});
