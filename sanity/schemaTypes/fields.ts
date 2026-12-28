import {
  type ConditionalProperty,
  defineArrayMember,
  defineField,
  type Rule,
} from "sanity";

import { isInEdition } from "../../lib/models";
import {
  LANGUAGES,
  type LocalizedEntry,
  missingLanguages,
} from "../lib/localized";

type Common = {
  name: string;
  title: string;
  description?: string;
  group?: string;
  fieldset?: string;
  hidden?: ConditionalProperty;
};

/** Hides a field unless another field next to it has one of these values. */
export const showWhen =
  (field: string, ...values: unknown[]): ConditionalProperty =>
  ({ parent }) =>
    !values.includes((parent as Record<string, unknown> | undefined)?.[field]);

type LocalizedKind = "String" | "Text" | "SimpleBlockContent";

export const localizedField = ({
  kind = "String",
  required = false,
  ...field
}: Common & { kind?: LocalizedKind; required?: boolean }) =>
  defineField({
    ...field,
    type: `internationalizedArray${kind}`,
    validation: (rule: Rule) => [
      rule.custom((entries: LocalizedEntry[] | undefined, { hidden }) => {
        if (!required || hidden) return true;
        const hasDutch = !missingLanguages(entries).some(
          ({ id }) => id === "nl",
        );
        return hasDutch || "Vul minstens de Nederlandse tekst in.";
      }),
      rule
        .custom((entries: LocalizedEntry[] | undefined) => {
          const missing = missingLanguages(entries);
          if (missing.length === 0 || missing.length === LANGUAGES.length) {
            return true;
          }
          return `Nog niet vertaald: ${missing.map(({ title }) => title).join(", ")}.`;
        })
        .warning(),
    ],
  });

const altField = defineField({
  name: "alt",
  title: "Wat staat er op de foto?",
  description: "Eén zin, voor wie de foto niet kan zien en voor Google.",
  placeholder: "Drie vrienden dansen in de tent",
  type: "string",
});

export const imageField = ({
  required = false,
  hotspot = true,
  ...field
}: Common & { required?: boolean; hotspot?: boolean }) =>
  defineField({
    ...field,
    type: "image",
    options: { hotspot },
    fields: [altField],
    validation: (rule) =>
      required ? rule.required().assetRequired().error("Kies een foto.") : rule,
  });

/** For arrays of photos: drop several at once, drag to reorder. */
export const imagesField = ({ max, ...field }: Common & { max?: number }) =>
  defineField({
    ...field,
    type: "array",
    options: { layout: "grid" },
    of: [
      defineArrayMember({
        type: "image",
        options: { hotspot: true },
        fields: [altField],
      }),
    ],
    validation: (rule) => (max ? rule.max(max) : rule),
  });

export const urlField = ({
  required = false,
  placeholder,
  ...field
}: Common & { required?: boolean; placeholder?: string }) =>
  defineField({
    ...field,
    placeholder,
    type: "url",
    validation: (rule) => {
      const link = rule
        .uri({ scheme: ["http", "https"] })
        .error("Plak de volledige link, met https:// vooraan.");
      return required ? link.required() : link;
    },
  });

/** `perEdition` warns when the date is left over from a past summer. */
export const momentField = ({
  required = false,
  perEdition = false,
  ...field
}: Common & { required?: boolean; perEdition?: boolean }) =>
  defineField({
    ...field,
    type: "datetime",
    options: {
      dateFormat: "DD/MM/YYYY",
      timeFormat: "HH:mm",
      timeStep: 15,
      displayTimeZone: "Europe/Brussels",
      allowTimeZoneSwitch: false,
    },
    validation: (rule) => [
      required ? rule.required() : rule,
      rule
        .custom((moment) =>
          perEdition && moment && !isInEdition(moment)
            ? "Dit is een datum van een vorige editie. De site telt ze als niet ingevuld."
            : true,
        )
        .warning(),
    ],
  });

export const timeField = ({
  required = false,
  placeholder,
  ...field
}: Common & { required?: boolean; placeholder: string }) =>
  defineField({
    ...field,
    placeholder,
    type: "string",
    validation: (rule) => {
      const time = rule
        .regex(/^([01]\d|2[0-3]):[0-5]\d$/, { name: "uu:mm" })
        .error(`Schrijf het uur als uu:mm, bv. ${placeholder}.`);
      return required ? time.required() : time;
    },
  });

export const FESTIVAL_DAY_TITLES = {
  friday: "Vrijdag",
  saturday: "Zaterdag",
  sunday: "Zondag",
} as const;

export const dayField = (field: Partial<Common> = {}) =>
  defineField({
    name: "day",
    title: "Dag",
    ...field,
    type: "string",
    options: {
      list: [
        { title: FESTIVAL_DAY_TITLES.friday, value: "friday" },
        { title: FESTIVAL_DAY_TITLES.saturday, value: "saturday" },
        { title: FESTIVAL_DAY_TITLES.sunday, value: "sunday" },
      ],
      layout: "radio",
      direction: "horizontal",
    },
    validation: (rule) => rule.required(),
  });

const NETWORKS = [
  { title: "Instagram", value: "instagram" },
  { title: "Facebook", value: "facebook" },
  { title: "Spotify", value: "spotify" },
  { title: "YouTube", value: "youtube" },
  { title: "TikTok", value: "tiktok" },
  { title: "SoundCloud", value: "soundcloud" },
  { title: "Website", value: "website" },
];

export const socialsField = (field: Omit<Common, "name">) =>
  defineField({
    name: "socials",
    ...field,
    type: "array",
    of: [
      defineArrayMember({
        type: "object",
        name: "social",
        title: "Link",
        fields: [
          defineField({
            name: "network",
            title: "Netwerk",
            type: "string",
            options: { list: NETWORKS },
            validation: (rule) => rule.required(),
          }),
          urlField({
            name: "url",
            title: "Link",
            placeholder: "https://www.instagram.com/zomaarzomert",
            required: true,
          }),
        ],
        preview: { select: { title: "network", subtitle: "url" } },
      }),
    ],
  });

export const linkAnnotation = {
  name: "link",
  type: "object",
  title: "Link",
  fields: [
    defineField({
      name: "href",
      type: "url",
      title: "Link",
      description: "Een volledige link, of een pagina van de site zoals /menu.",
      validation: (rule) =>
        rule.required().uri({
          allowRelative: true,
          scheme: ["http", "https", "mailto"],
        }),
    }),
  ],
};
