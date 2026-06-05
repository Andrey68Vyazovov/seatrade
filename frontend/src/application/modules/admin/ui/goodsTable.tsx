import { Pencil, Trash2 } from "lucide-react";

import { cn } from "@/library/utils";

import type { UIGoodRow } from "../types";

const headCls = "text-[11px] tracking-[0.14em] uppercase text-ink-dim px-3 py-2 min-w-0";
const cellCls = "text-xs text-ink px-3 py-2.5 min-w-0";
const actionBtnCls = "bg-transparent border-0 text-ink p-[5px_7px] cursor-pointer leading-none";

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
      <div className="text-center py-10 text-ink-dim text-[13px]">
        Товаров нет
      </div>
    );
  }

  return (
    <div>
      <div className="flex border-b border-panel-line">
        <div className={headCls} style={{ flex: 0.5 }}>Иконка</div>
        <div className={headCls} style={{ flex: 2   }}>Название</div>
        <div className={headCls} style={{ flex: 1.5 }}>Цена</div>
        <div className={headCls} style={{ flex: 1.5 }}>Статус</div>
        <div className={headCls} style={{ flex: 1   }}>Действия</div>
      </div>

      {goods.map((g, i) => (
        <div
          key={g.id}
          className={cn(
            "flex items-center border-b transition-opacity duration-150",
            g.isActive ? "opacity-100" : "opacity-50",
            i < goods.length - 1 ? "border-panel-line" : "border-transparent"
          )}
        >
          <div className={cn(cellCls, "text-[22px]")} style={{ flex: 0.5 }}>{g.icon}</div>
          <div className={cellCls}                    style={{ flex: 2   }}>{g.name}</div>
          <div className={cn(cellCls, "text-ink-dim")} style={{ flex: 1.5 }}>{g.priceRange}</div>

          <div className={cellCls} style={{ flex: 1.5 }}>
            <button
              onClick={() => onToggle(g.id)}
              className={cn(
                "bg-transparent text-[9px] tracking-[0.12em] uppercase px-2 py-0.5 cursor-pointer rounded-sm border",
                g.isActive ? "border-ok text-ok" : "border-panel-line text-ink-dim"
              )}
            >
              {g.isActive ? "Активен" : "Скрыт"}
            </button>
          </div>

          <div className="flex gap-1" style={{ flex: 1 }}>
            <button onClick={() => onEdit(g.id)}   className={actionBtnCls} title="Редактировать"><Pencil size={13} /></button>
            <button onClick={() => onDelete(g.id)} className={cn(actionBtnCls, "text-danger")} title="Удалить"><Trash2 size={13} /></button>
          </div>
        </div>
      ))}
    </div>
  );
}

export { GoodsTable };
