import { observer } from "mobx-react-lite";
import { useEffect } from "react";

import { stores } from "@/application/core/root/stores";
import { Button } from "@/library/ui/button";

import { GoodForm, GoodsTable } from "../ui";

const GoodsTab = observer(() => {
  useEffect(() => {
    stores.admin.mount();
    return stores.admin.unmount;
  }, []);

  if (!stores.admin.mounted) return null;
  if (!stores.admin.initialized)
    return (
      <div className="p-10 text-center text-ink-dim text-xs">Загрузка...</div>
    );

  const {
    goods,
    icons,
    mode,
    formKey,
    formTitle,
    formValues,
    formError,
    onOpenCreate,
    onOpenEdit,
    onClose,
    onSave,
    onToggle,
    onDelete,
  } = stores.admin.view;

  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-label tracking-caps-lg uppercase text-ink-dim">
          {goods.length} товаров
        </span>
        {mode === "list" ? (
          <Button variant="gold" size="xs" onClick={onOpenCreate}>
            + Добавить
          </Button>
        ) : (
          <div className="flex gap-2">
            <Button form="good-form" type="submit" variant="gold" size="xs">
              Сохранить
            </Button>
            <Button type="button" variant="sea" size="xs" onClick={onClose}>
              Отмена
            </Button>
          </div>
        )}
      </div>

      {mode !== "list" && (
        <GoodForm
          key={formKey}
          title={formTitle}
          initial={formValues}
          icons={icons}
          onSave={onSave}
          error={formError}
        />
      )}

      <div className="bg-panel border border-panel-line rounded text-ink overflow-hidden backdrop-blur">
        <GoodsTable
          goods={goods}
          onEdit={onOpenEdit}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      </div>
    </div>
  );
});

export { GoodsTab };
