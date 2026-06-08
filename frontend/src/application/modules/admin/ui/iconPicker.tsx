import { cn } from "@/library/utils";

function IconPicker({
  value,
  icons,
  onChange,
}: {
  value: string;
  icons: { emoji: string; label: string }[];
  onChange: (emoji: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {icons.map(({ emoji, label }) => (
        <button
          key={emoji}
          type="button"
          title={label}
          onClick={() => onChange(emoji)}
          className={cn(
            "w-9 h-9 text-lg rounded cursor-pointer flex items-center justify-center transition-all duration-100",
            value === emoji
              ? "bg-surface-active border border-gold"
              : "bg-surface border border-surface-line"
          )}
        >
          {emoji}
        </button>
      ))}
    </div>
  );
}

export { IconPicker };
