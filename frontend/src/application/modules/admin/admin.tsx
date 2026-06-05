import { useState } from "react";
import { useNavigate } from "react-router";

import { routes } from "@/application/core";
import { tokenStorage } from "@/application/core/token-storage";
import { Button } from "@/library/ui/button";
import { cn } from "@/library/utils";

import { GoodsTab } from "./goodsTab";

const TABS = [
  { id: "goods", label: "Товары" },
  { id: "other", label: "Прочее" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("goods");

  const handleLogout = () => {
    tokenStorage.clear();
    navigate(routes.auth.path, { replace: true });
  };

  return (
    <div className="sea-bg min-h-screen flex justify-center overflow-y-auto">
      <div className="w-full max-w-[960px] px-6 py-8 flex flex-col self-start">
        <header className="flex items-center justify-between border-b border-panel-line pb-5">
          <div>
            <h1 className="m-0 text-2xl font-bold tracking-[0.16em] uppercase text-gold">
              Адмиралтейство
            </h1>
            <p className="mt-1 text-[10px] tracking-[0.12em] uppercase text-ink-dim">
              Панель управления
            </p>
          </div>
          <Button variant="sea" size="xs" onClick={handleLogout}>
            Выйти
          </Button>
        </header>

        <nav className="flex border-b border-panel-line mb-6">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "bg-transparent border-0 border-b-2 font-[inherit] text-[11px] tracking-[0.14em] uppercase pt-3.5 pb-3 px-5 cursor-pointer transition-colors duration-150 -mb-px",
                activeTab === tab.id
                  ? "border-gold text-gold"
                  : "border-transparent text-ink-dim"
              )}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main>
          {activeTab === "goods" && <GoodsTab />}
          {activeTab === "other" && (
            <div className="min-h-[300px] flex items-center justify-center border border-dashed border-panel-line rounded-md text-ink-dim text-[13px] tracking-[0.06em]">
              Раздел в разработке
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export { AdminPage };
