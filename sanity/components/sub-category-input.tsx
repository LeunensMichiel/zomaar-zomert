import { type StringInputProps, useFormValue } from "sanity";

import { MENU_SUB_CATEGORIES, type MenuCategory } from "../../lib/menu";

/** Only offers the kinds that belong to the chosen category. */
export function SubCategoryInput(props: StringInputProps) {
  const category = useFormValue(["category"]) as MenuCategory | undefined;
  const allowed: readonly string[] = category
    ? MENU_SUB_CATEGORIES[category]
    : [];
  const { schemaType } = props;
  const list = (schemaType.options?.list ?? []).filter((option) =>
    allowed.includes(
      typeof option === "string" ? option : (option.value ?? ""),
    ),
  );

  return props.renderDefault({
    ...props,
    schemaType: {
      ...schemaType,
      options: { ...schemaType.options, list },
    },
  });
}
