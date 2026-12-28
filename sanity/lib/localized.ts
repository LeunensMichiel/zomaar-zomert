export const LANGUAGES = [
  { id: "nl", title: "Nederlands" },
  { id: "fr", title: "Français" },
  { id: "en", title: "English" },
];

export type LocalizedEntry = { language?: string; value?: unknown };

const isEmpty = (value: unknown) =>
  value === undefined ||
  value === null ||
  value === "" ||
  (Array.isArray(value) && value.length === 0);

/** The Dutch text of a localized field, for previews in the Studio. */
export const dutch = (entries: LocalizedEntry[] | undefined) =>
  (entries?.find(({ language }) => language === "nl")?.value ??
    entries?.find(({ value }) => !isEmpty(value))?.value) as string | undefined;

export const missingLanguages = (entries: LocalizedEntry[] | undefined) =>
  LANGUAGES.filter(({ id }) =>
    isEmpty(entries?.find(({ language }) => language === id)?.value),
  );
