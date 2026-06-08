import { Pencil, Trash2 } from "lucide-react";

import { type Column, Table } from "@/library/ui/table";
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
  const columns: Column<UIGoodRow>[] = [
    {
      header: "Иконка",
      width: "0.5fr",
      cellClassName: "text-icon",
      cell: (g) => g.icon,
    },
    { header: "Название", width: "2fr", cell: (g) => g.name },
    {
      header: "Цена",
      width: "1.5fr",
      cellClassName: "text-ink-dim",
      cell: (g) => g.priceRange,
    },
    {
      header: "Статус",
      width: "1.5fr",
      cell: (g) => (
        <button
          onClick={() => onToggle(g.id)}
          className={cn(
            "bg-transparent text-micro tracking-caps-sm uppercase px-2 py-0.5 cursor-pointer rounded-sm border",
            g.isActive ? "border-ok text-ok" : "border-panel-line text-ink-dim"
          )}
        >
          {g.isActive ? "Активен" : "Скрыт"}
        </button>
      ),
    },
    {
      header: "Действия",
      width: "1fr",
      cell: (g) => (
        <div className="flex gap-1">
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
      ),
    },
  ];

  return (
    <Table
      columns={columns}
      rows={goods}
      rowKey={(g) => g.id}
      rowClassName={(g) => (g.isActive ? "opacity-100" : "opacity-50")}
      empty="Товаров нет"
    />
  );
}

export { GoodsTable };
