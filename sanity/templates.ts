import type { MenuCategory } from "../lib/menu";

const menuTemplate = (id: string, title: string, category: MenuCategory) => ({
  id,
  title,
  schemaType: "menuItem",
  value: { category },
});

export const MENU_TEMPLATES = [
  menuTemplate("menu-drinks", "Drankje", "Drinks"),
  menuTemplate("menu-food", "Gerecht", "Food"),
] as const;
