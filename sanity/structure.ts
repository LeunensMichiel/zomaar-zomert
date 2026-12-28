import { AddIcon } from "@sanity/icons/Add";
import { ArchiveIcon } from "@sanity/icons/Archive";
import { CalendarIcon } from "@sanity/icons/Calendar";
import { ClockIcon } from "@sanity/icons/Clock";
import { DiamondIcon } from "@sanity/icons/Diamond";
import { IceCreamIcon } from "@sanity/icons/IceCream";
import { InfoOutlineIcon } from "@sanity/icons/InfoOutline";
import { LemonIcon } from "@sanity/icons/Lemon";
import { UsersIcon } from "@sanity/icons/Users";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { StructureResolver } from "sanity/structure";

import { getEdition } from "../lib/models";
import { apiVersion } from "./env";
import { MENU_TEMPLATES } from "./templates";

// https://www.sanity.io/docs/structure-builder-cheat-sheet
export const structure: StructureResolver = (S, context) => {
  const edition = getEdition();

  const orderable = (type: string, title: string, icon: typeof ClockIcon) =>
    orderableDocumentListDeskItem({
      type,
      id: `orderable-${type}`,
      title,
      icon,
      S,
      context,
    });

  const menuList = (
    template: (typeof MENU_TEMPLATES)[number],
    title: string,
    icon: typeof ClockIcon,
  ) =>
    orderableDocumentListDeskItem({
      type: "menuItem",
      id: `orderable-${template.id}`,
      title,
      icon,
      filter: `category == "${template.value.category}"`,
      // The plugin's own button would open an item without a category.
      createIntent: false,
      menuItems: [
        S.menuItem()
          .title(`${template.title} toevoegen`)
          .icon(AddIcon)
          .intent({
            type: "create",
            params: { type: "menuItem", template: template.id },
          })
          .serialize(),
      ],
      S,
      context,
    });

  const filtered = (
    type: string,
    id: string,
    title: string,
    icon: typeof ClockIcon,
    filter: string,
    params: Record<string, string> = {},
  ) =>
    S.listItem()
      .id(id)
      .title(title)
      .icon(icon)
      .child(
        S.documentTypeList(type)
          .id(id)
          .title(title)
          .filter(`_type == "${type}" && ${filter}`)
          .params(params)
          .apiVersion(apiVersion),
      );

  return S.list()
    .title("Inhoud")
    .items([
      S.divider().title("Zomaar Zomert"),
      S.listItem().singleton("homePage"),
      S.listItem()
        .id("artists")
        .title("Artiesten")
        .icon(UsersIcon)
        .child(
          S.list()
            .id("artists")
            .title("Artiesten")
            .items([
              filtered(
                "artist",
                "artists-current",
                `Editie ${edition.year}`,
                UsersIcon,
                "(!defined(showFrom) || showFrom >= $start)",
                { start: edition.start },
              ),
              filtered(
                "artist",
                "artists-past",
                "Vorige edities",
                ArchiveIcon,
                "showFrom < $start",
                { start: edition.start },
              ),
            ]),
        ),
      orderable("event", "Randactiviteiten", CalendarIcon),
      orderable("infoBlock", "Praktische info", InfoOutlineIcon),
      S.listItem()
        .id("menu")
        .title("Menu")
        .icon(IceCreamIcon)
        .child(
          S.list()
            .id("menu")
            .title("Menu")
            .items([
              menuList(MENU_TEMPLATES[0], "Drank", LemonIcon),
              menuList(MENU_TEMPLATES[1], "Eten", IceCreamIcon),
            ]),
        ),
      orderable("historyEntry", "Ons verhaal", ClockIcon),

      S.divider().title("Zomaar Wintert"),
      S.listItem().singleton("wintertEdition"),

      S.divider().title("Beide sites"),
      S.listItem()
        .id("partners")
        .title("Partners")
        .icon(DiamondIcon)
        .child(
          S.list()
            .id("partners")
            .title("Partners")
            .items([
              filtered(
                "partner",
                "partners-active",
                "Doen mee dit jaar",
                DiamondIcon,
                "active == true",
              ),
              filtered(
                "partner",
                "partners-inactive",
                "Doen niet mee",
                ArchiveIcon,
                "active != true",
              ),
            ]),
        ),
      S.listItem().singleton("siteSettings"),
    ]);
};
