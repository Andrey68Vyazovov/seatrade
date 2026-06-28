import { computed } from "mobx";
import {
  _async,
  _await,
  ExtendedModel,
  model,
  modelAction,
  modelClass,
  modelFlow,
  prop,
} from "mobx-keystone";
import { toast } from "sonner";

import { mitt } from "@/adapter/events";
import type { IGoodItem, IIconOption } from "@/adapter/types";
import { Base } from "@/library/models";

import type { UIGoodFormValues } from "./types";
import { view } from "./view";

@model("Admin/GoodsStore")
class GoodsAdminStore extends ExtendedModel(modelClass<Base>(Base), {
  goods: prop<IGoodItem[]>(() => []),
  icons: prop<IIconOption[]>(() => []),
  mode: prop<"list" | "form">(() => "list"),
  editingId: prop<string | null>(() => null),
  formError: prop<string | null>(() => null),
}) {
  @computed
  get view() {
    return view(
      this.goods,
      this.icons,
      this.mode,
      this.editingId,
      this.formError,
      {
        onOpenCreate: this.openCreate,
        onOpenEdit: this.openEdit,
        onClose: this.closeForm,
        onSave: this.save,
        onToggle: this.toggle,
        onDelete: this.delete,
      }
    );
  }

  @modelFlow
  init = _async(function* (this: GoodsAdminStore) {
    const [goods, icons] = yield* _await(
      Promise.all([
        mitt.emit("admin.goods.list"),
        mitt.emit("admin.goods.icons"),
      ])
    );
    this.goods = goods;
    this.icons = icons;
  });

  @modelAction
  resetState = () => {
    this.goods = [];
    this.icons = [];
    this.mode = "list";
    this.editingId = null;
    this.formError = null;
  };

  @modelAction
  openCreate = () => {
    this.mode = "form";
    this.editingId = null;
    this.formError = null;
  };

  @modelAction
  openEdit = (id: string) => {
    this.mode = "form";
    this.editingId = id;
    this.formError = null;
  };

  @modelAction
  closeForm = () => {
    this.mode = "list";
    this.editingId = null;
    this.formError = null;
  };

  @modelFlow
  save = _async(function* (this: GoodsAdminStore, values: UIGoodFormValues) {
    const min = parseInt(values.minPrice);
    const max = parseInt(values.maxPrice);
    const data = {
      name: values.name.trim(),
      icon: values.icon,
      minPrice: min,
      maxPrice: max,
    };

    try {
      this.formError = null;

      if (this.editingId === null) {
        const good = yield* _await(mitt.emit("admin.goods.create", data));
        this.goods = [...this.goods, good];
        this.mode = "list";
      } else {
        const good = yield* _await(
          mitt.emit("admin.goods.update", { id: this.editingId, ...data })
        );
        this.goods = this.goods.map((g) => (g.id === good.id ? good : g));
        this.mode = "list";
        this.editingId = null;
      }
    } catch (e: unknown) {
      const err = e as {
        response?: { data?: { detail?: string } };
        message?: string;
      };
      this.formError =
        err.response?.data?.detail ?? err.message ?? "Ошибка при сохранении";
    }
  });

  @modelFlow
  toggle = _async(function* (this: GoodsAdminStore, id: string) {
    const good = this.goods.find((g) => g.id === id);
    if (!good) return;
    try {
      const updated = yield* _await(
        mitt.emit("admin.goods.update", { id, isActive: !good.isActive })
      );
      this.goods = this.goods.map((g) => (g.id === updated.id ? updated : g));
    } catch {
      toast.error("Не удалось изменить статус товара");
    }
  });

  @modelFlow
  delete = _async(function* (this: GoodsAdminStore, id: string) {
    try {
      yield* _await(mitt.emit("admin.goods.delete", id));
      this.goods = this.goods.filter((g) => g.id !== id);
    } catch {
      toast.error("Не удалось удалить товар");
    }
  });
}

export { GoodsAdminStore };
