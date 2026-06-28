import type { IGoodItem, IIconOption } from "@/adapter/types";

import type { AdminGoodsView, ViewActions } from "./types";

export function view(
  goods: IGoodItem[],
  icons: IIconOption[],
  mode: "list" | "form",
  editingId: string | null,
  formError: string | null,
  actions: ViewActions
): AdminGoodsView {
  const editing = editingId
    ? (goods.find((g) => g.id === editingId) ?? null)
    : null;

  return {
    goods: goods.map((g) => ({
      id: g.id,
      icon: g.icon,
      name: g.name,
      priceRange: `${g.minPrice} – ${g.maxPrice}`,
      isActive: g.isActive,
    })),
    icons,
    mode,
    formKey: editingId ?? "new",
    formTitle: editingId ? "Редактировать товар" : "Новый товар",
    formValues: editing
      ? {
          name: editing.name,
          icon: editing.icon,
          minPrice: String(editing.minPrice),
          maxPrice: String(editing.maxPrice),
        }
      : { name: "", icon: "", minPrice: "", maxPrice: "" },
    formError,
    ...actions,
  };
}
