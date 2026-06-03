import { useState } from "react";

import type { UIGoodFormValues } from "../types";
import { IconPicker } from "./iconPicker";

const inputCls =
  "bg-white/5 border border-panel-line rounded-sm text-ink font-[inherit] text-[13px] px-2.5 py-2 outline-none w-full";

const labelCls = "text-[10px] tracking-[0.14em] uppercase text-ink-dim block mb-1";

function GoodForm({
  title,
  initial,
  icons,
  onSave,
  error,
}: {
  title: string;
  initial: UIGoodFormValues;
  icons: { emoji: string; label: string }[];
  onSave: (values: UIGoodFormValues) => void;
  error: string | null;
}) {
  const [values, setValues] = useState<UIGoodFormValues>(initial);
  const set =
    (field: keyof UIGoodFormValues) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setValues((v) => ({ ...v, [field]: e.target.value }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const min = parseInt(values.minPrice);
    const max = parseInt(values.maxPrice);
    if (!values.name.trim() || !values.icon) return;
    if (isNaN(min) || min <= 0 || isNaN(max) || max < min) return;
    onSave(values);
  };

  return (
    <form
      id="good-form"
      onSubmit={handleSubmit}
      className="bg-panel border border-panel-line text-ink rounded p-3 backdrop-blur mb-0.5 flex flex-col gap-3.5"
    >
      <p className="m-0 text-[11px] tracking-[0.14em] uppercase text-gold">
        {title}
      </p>

      <div>
        <label className={labelCls}>Название</label>
        <input className={inputCls} value={values.name} onChange={set("name")} autoFocus />
      </div>

      <div>
        <label className={labelCls}>
          Иконка{" "}
          {values.icon && (
            <span className="ml-1.5 text-lg">{values.icon}</span>
          )}
        </label>
        <IconPicker
          value={values.icon}
          icons={icons}
          onChange={(emoji) => setValues((v) => ({ ...v, icon: emoji }))}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <div>
          <label className={labelCls}>Мин. цена</label>
          <input className={inputCls} type="number" min={1} value={values.minPrice} onChange={set("minPrice")} />
        </div>
        <div>
          <label className={labelCls}>Макс. цена</label>
          <input className={inputCls} type="number" min={1} value={values.maxPrice} onChange={set("maxPrice")} />
        </div>
      </div>

      {error && <p className="m-0 text-[11px] text-danger">{error}</p>}
    </form>
  );
}

export { GoodForm };
