import { Pencil, Trash2 } from "lucide-react";

import { cn } from "@/library/utils";

import type { UIGoodRow } from "../types";

function GoodsTable({
  goods,
  onEdit,
  onToggle,
  onDelete,
}: {
  goods: UIGoodRow[];
  onEdit: (id: string) => void;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  if (goods.length === 0) {
    return (
      <div className="text-center py-10 text-ink-dim text-body-sm">
        Товаров нет
      </div>
    );
  }

  return (
    <div>
      <div
        className="grid border-b border-panel-line"
        style={{
          gridTemplateColumns:
            "minmax(0,0.5fr) minmax(0,2fr) minmax(0,1.5fr) minmax(0,1.5fr) minmax(0,1fr)",
        }}
      >
        <div className="caps-label text-label px-3 py-2 min-w-0">Иконка</div>
        <div className="caps-label text-label px-3 py-2 min-w-0">Название</div>
        <div className="caps-label text-label px-3 py-2 min-w-0">Цена</div>
        <div className="caps-label text-label px-3 py-2 min-w-0">Статус</div>
        <div className="caps-label text-label px-3 py-2 min-w-0">Действия</div>
      </div>

      {goods.map((g, i) => (
        <div
          key={g.id}
          className={cn(
            "grid items-center border-b transition-opacity duration-150",
            g.isActive ? "opacity-100" : "opacity-50",
            i < goods.length - 1 ? "border-panel-line" : "border-transparent"
          )}
          style={{
            gridTemplateColumns:
              "minmax(0,0.5fr) minmax(0,2fr) minmax(0,1.5fr) minmax(0,1.5fr) minmax(0,1fr)",
          }}
        >
          <div className="text-icon text-ink px-3 py-2.5 min-w-0">{g.icon}</div>
          <div className="text-xs text-ink px-3 py-2.5 min-w-0">{g.name}</div>
          <div className="text-xs text-ink-dim px-3 py-2.5 min-w-0">
            {g.priceRange}
          </div>

          <div className="text-xs text-ink px-3 py-2.5 min-w-0">
            <button
              onClick={() => onToggle(g.id)}
              className={cn(
                "bg-transparent text-micro tracking-caps-sm uppercase px-2 py-0.5 cursor-pointer rounded-sm border",
                g.isActive
                  ? "border-ok text-ok"
                  : "border-panel-line text-ink-dim"
              )}
            >
              {g.isActive ? "Активен" : "Скрыт"}
            </button>
          </div>

          <div className="flex gap-1 px-3 min-w-0">
            <button
              onClick={() => onEdit(g.id)}
              className="icon-btn text-ink"
              title="Редактировать"
            >
              <Pencil size={13} />
            </button>
            <button
              onClick={() => onDelete(g.id)}
              className="icon-btn text-danger"
              title="Удалить"
            >
              <Trash2 size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export { GoodsTable };
