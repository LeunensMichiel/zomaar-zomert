export const MENU_CATEGORIES = ["Drinks", "Food"] as const;
export type MenuCategory = (typeof MENU_CATEGORIES)[number];

export const MENU_SUB_CATEGORIES = {
  Drinks: ["water", "soft-drinks", "beers", "wines", "cocktails-spirits"],
  Food: ["meals", "snacks"],
} as const satisfies Record<MenuCategory, readonly string[]>;
