import { type SchemaTypeDefinition } from "sanity";

import { artist } from "./artist";
import { artistBlockContent } from "./artistBlockContent";
import { event } from "./event";
import { historyEntry } from "./historyEntry";
import { homePage } from "./homePage";
import { infoBlock } from "./infoBlock";
import { menuItem } from "./menuItem";
import { partner } from "./partner";
import { simpleBlockContent } from "./simpleBlockContent";
import { siteSettings } from "./siteSettings";
import { wintertEdition } from "./wintertEdition";

export const schemaTypes: SchemaTypeDefinition[] = [
  artist,
  artistBlockContent,
  event,
  historyEntry,
  homePage,
  infoBlock,
  menuItem,
  partner,
  simpleBlockContent,
  siteSettings,
  wintertEdition,
];
