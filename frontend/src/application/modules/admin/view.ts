import type { IGoodItem, IIconOption } from "@/adapter/types";

import type { AdminGoodsView, ViewActions } from "./types";

export function view(
  goods:     IGoodItem[],
  icons:     IIconOption[],
  mode:      "list" | "create" | "edit",
  editingId: string | null,
  formError: string | null,
  actions:   ViewActions,
): AdminGoodsView {
  const editing = editingId ? goods.find((g) => g.id === editingId) ?? null : null;

  return {
    goods: goods.map((g) => ({
      id:         g.id,
      icon:       g.icon,
      name:       g.name,
      priceRange: `${g.min_price} – ${g.max_price}`,
      isActive:   g.is_active,
    })),
    icons,
    mode,
    formTitle:  mode === "edit" ? "Редактировать товар" : "Новый товар",
    formValues: editing
      ? { name: editing.name, icon: editing.icon, minPrice: String(editing.min_price), maxPrice: String(editing.max_price) }
      : { name: "", icon: "", minPrice: "", maxPrice: "" },
    formError,
    ...actions,
  };
}
