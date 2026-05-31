import { useState } from "react";
import { useNavigate } from "react-router";

import { routes } from "@/application/core";
import { tokenStorage } from "@/application/core/token-storage";
import { G, C, btn } from "@/application/modules/game/theme";
import { GoodsTab } from "./goods-tab";

const TABS = [
  { id: "goods", label: "Товары" },
  { id: "other", label: "Прочее" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function AdminPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabId>("goods");

  const handleLogout = () => {
    tokenStorage.clearAdmin();
    navigate(routes.auth.path, { replace: true });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: `radial-gradient(ellipse at 50% 40%, ${C.seaTop} 0%, #043848 70%)`,
      display: 'flex',
      justifyContent: 'center',
      overflowY: 'auto',
    }}>
      <div
        style={{
          width: "100%",
          maxWidth: 960,
          padding: "32px 24px",
          display: "flex",
          flexDirection: "column",
          gap: 0,
          alignSelf: 'flex-start',
        }}
      >
        <header
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: `1px solid ${G.panelLine}`,
            paddingBottom: 20,
            marginBottom: 0,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 24,
                fontWeight: 700,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: G.gold,
              }}
            >
              Адмиралтейство
            </h1>
            <p
              style={{
                margin: "4px 0 0",
                fontSize: 10,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: G.inkDim,
              }}
            >
              Панель управления
            </p>
          </div>
          <button style={{ ...btn, fontSize: 11 }} onClick={handleLogout}>
            Выйти
          </button>
        </header>

        <nav
          style={{
            display: "flex",
            gap: 0,
            borderBottom: `1px solid ${G.panelLine}`,
            marginBottom: 24,
          }}
        >
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                background: "transparent",
                border: "none",
                borderBottom: `2px solid ${activeTab === tab.id ? G.gold : "transparent"}`,
                color: activeTab === tab.id ? G.gold : G.inkDim,
                fontFamily: "inherit",
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                padding: "14px 20px 12px",
                cursor: "pointer",
                transition: "color .15s",
                marginBottom: -1,
              }}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        <main>
          {activeTab === "goods" && <GoodsTab />}
          {activeTab === "other" && (
            <div
              style={{
                minHeight: 300,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                border: `1px dashed ${G.panelLine}`,
                borderRadius: 6,
                color: G.inkDim,
                fontSize: 13,
                letterSpacing: "0.06em",
              }}
            >
              Раздел в разработке
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export { AdminPage };
