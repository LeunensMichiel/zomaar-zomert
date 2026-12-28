import { MoonIcon } from "@sanity/icons/Moon";
import { defineArrayMember, defineField, defineType } from "sanity";

import { localizedField, momentField } from "./fields";

export const wintertEdition = defineType({
  name: "wintertEdition",
  title: "Zomaar Wintert",
  type: "document",
  icon: MoonIcon,
  groups: [
    { name: "practical", title: "Praktisch", default: true },
    { name: "texts", title: "Teksten" },
    { name: "photos", title: "Foto's" },
  ],
  fieldsets: [
    { name: "time", title: "Wanneer", options: { columns: 2 } },
    { name: "place", title: "Waar", options: { columns: 2 } },
    {
      name: "pitch",
      title: "Slogan",
      description: "“Itterbeek heeft geen bergen. Wel après-ski.”",
    },
    { name: "bar", title: "Bar" },
    { name: "food", title: "Eten" },
  ],
  fields: [
    momentField({
      name: "startsAt",
      title: "Begin",
      description: "Past overal mee aan: site, agenda, mails en Google.",
      group: "practical",
      fieldset: "time",
      required: true,
    }),
    momentField({
      name: "endsAt",
      title: "Einde",
      description: "Daarna verdwijnt de reclame op de zomersite.",
      group: "practical",
      fieldset: "time",
      required: true,
    }),
    defineField({
      name: "venue",
      title: "Plek",
      placeholder: "Sint-Anna-Pede",
      type: "string",
      group: "practical",
      fieldset: "place",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "town",
      title: "Gemeente",
      placeholder: "Itterbeek",
      type: "string",
      group: "practical",
      fieldset: "place",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "acts",
      title: "Dj's",
      description:
        "Van groot naar klein. Kort houden: de namen vullen de hele breedte.",
      type: "array",
      group: "practical",
      of: [
        defineArrayMember({
          type: "string",
          validation: (rule) =>
            rule.max(12).warning("Lange namen lopen van het scherm."),
        }),
      ],
      validation: (rule) => rule.required().min(1).unique(),
    }),
    defineField({
      name: "showOnHome",
      title: "Maak reclame op zomaarzomert.be",
      description: "Het grote winterblok op de startpagina, tot het einde.",
      type: "boolean",
      group: "practical",
      initialValue: true,
    }),

    localizedField({
      name: "pitchTitle",
      title: "Eerste zin",
      group: "texts",
      fieldset: "pitch",
      required: true,
    }),
    localizedField({
      name: "pitchPunchline",
      title: "Tweede zin (groot)",
      group: "texts",
      fieldset: "pitch",
      required: true,
    }),
    localizedField({
      name: "pitchBody",
      title: "Uitleg",
      kind: "Text",
      group: "texts",
      fieldset: "pitch",
      required: true,
    }),
    localizedField({
      name: "barTitle",
      title: "Titel",
      group: "texts",
      fieldset: "bar",
      required: true,
    }),
    localizedField({
      name: "barBody",
      title: "Tekst",
      kind: "Text",
      group: "texts",
      fieldset: "bar",
      required: true,
    }),
    localizedField({
      name: "foodTitle",
      title: "Titel",
      group: "texts",
      fieldset: "food",
      required: true,
    }),
    localizedField({
      name: "foodBody",
      title: "Tekst",
      kind: "Text",
      group: "texts",
      fieldset: "food",
      required: true,
    }),

    defineField({
      name: "photos",
      title: "Foto's van vorige winter",
      description:
        "Hangen in de skilift. Tussen 6 en 12 foto's werkt het best.",
      type: "array",
      group: "photos",
      options: { layout: "grid" },
      of: [
        defineArrayMember({
          type: "image",
          options: { hotspot: true },
          fields: [
            localizedField({
              name: "alt",
              title: "Wat staat er op de foto?",
              description:
                "Eén zin, voor wie de foto niet kan zien en voor Google.",
            }),
          ],
        }),
      ],
      validation: (rule) => rule.min(4).max(14),
    }),
  ],
  validation: (rule) =>
    rule.custom((doc) => {
      const { startsAt, endsAt } = (doc ?? {}) as {
        startsAt?: string;
        endsAt?: string;
      };
      return !startsAt ||
        !endsAt ||
        new Date(endsAt).getTime() > new Date(startsAt).getTime()
        ? true
        : { message: "Het einde moet na het begin komen.", path: ["endsAt"] };
    }),
  preview: { prepare: () => ({ title: "Zomaar Wintert" }) },
});
