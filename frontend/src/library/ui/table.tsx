import type { ReactNode } from "react";

import { cn } from "@/library/utils";

export type Column<T> = {
  header: ReactNode;
  width: string;
  cell: (row: T) => ReactNode;
  cellClassName?: string;
};

type TableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  rowClassName?: (row: T) => string;
  empty?: ReactNode;
};

function Table<T>({
  columns,
  rows,
  rowKey,
  rowClassName,
  empty = "Нет данных",
}: TableProps<T>) {
  if (rows.length === 0) {
    return (
      <div className="text-center py-10 text-ink-dim text-body-sm">{empty}</div>
    );
  }

  const template = columns.map((c) => `minmax(0,${c.width})`).join(" ");

  return (
    <div>
      <div
        className="grid border-b border-panel-line"
        style={{ gridTemplateColumns: template }}
      >
        {columns.map((c, i) => (
          <div key={i} className="caps-label text-label px-3 py-2 min-w-0">
            {c.header}
          </div>
        ))}
      </div>

      {rows.map((row, i) => (
        <div
          key={rowKey(row)}
          className={cn(
            "grid items-center border-b transition-opacity duration-150",
            i < rows.length - 1 ? "border-panel-line" : "border-transparent",
            rowClassName?.(row)
          )}
          style={{ gridTemplateColumns: template }}
        >
          {columns.map((c, ci) => (
            <div
              key={ci}
              className={cn(
                "text-xs text-ink px-3 py-2.5 min-w-0",
                c.cellClassName
              )}
            >
              {c.cell(row)}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

export { Table };
