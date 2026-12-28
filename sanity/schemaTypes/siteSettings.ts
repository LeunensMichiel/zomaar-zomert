import { CogIcon } from "@sanity/icons/Cog";
import { defineField, defineType } from "sanity";

import { socialsField } from "./fields";

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Contact en sociale media",
  type: "document",
  icon: CogIcon,
  fields: [
    defineField({
      name: "contactEmail",
      title: "E-mailadres",
      description:
        "Staat onderaan elke pagina. Antwoorden op onze automatische mails komen hier ook toe.",
      placeholder: "info@zomaarzomert.be",
      type: "email",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "contactAddress",
      title: "Adres",
      description:
        "Enkel Nederlands is genoeg als het adres overal hetzelfde is.",
      type: "internationalizedArrayText",
    }),
    socialsField({
      title: "Sociale media",
      description: "De volgorde hier is de volgorde op de site.",
    }),
  ],
  preview: { prepare: () => ({ title: "Contact en sociale media" }) },
});
