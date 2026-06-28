import type { IIconOption } from "@/adapter/types";

export type UIGoodRow = {
  id:         string;
  icon:       string;
  name:       string;
  priceRange: string;
  isActive:   boolean;
};

export type UIGoodFormValues = {
  name:     string;
  icon:     string;
  minPrice: string;
  maxPrice: string;
};

export type AdminGoodsView = {
  goods:      UIGoodRow[];
  icons:      IIconOption[];
  mode:       "list" | "form";
  formKey:    string;
  formTitle:  string;
  formValues: UIGoodFormValues;
  formError:  string | null;
  onOpenCreate: () => void;
  onOpenEdit:   (id: string) => void;
  onClose:      () => void;
  onSave:       (values: UIGoodFormValues) => Promise<void>;
  onToggle:     (id: string) => Promise<void>;
  onDelete:     (id: string) => Promise<void>;
};

export type ViewActions = Pick<
  AdminGoodsView,
  "onOpenCreate" | "onOpenEdit" | "onClose" | "onSave" | "onToggle" | "onDelete"
>;
