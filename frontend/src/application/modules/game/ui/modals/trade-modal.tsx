import { observer } from "mobx-react-lite";
import { adapter } from "@/adapter/adapter";
import { ECONOMY, PLAYER } from "@/adapter/seatrade/game/constants";
import { G, modalWrap, modal, btn, btnPrimary } from "../../theme";
import { tradeRow, headRow } from "./trade-modal.styles";
import { CoinIcon } from "../coin-icon";

const TradeModal = observer(() => {
  const game = adapter.game;
  const { player, goods, nearestPort } = game;
  const port = nearestPort.port;

  const holdCounts: Record<string, number> = {};
  for (const id of player.hold) holdCounts[id] = (holdCounts[id] ?? 0) + 1;

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, minWidth: 560 }}>
        <h2
          style={{
            margin: "0 0 4px",
            fontSize: 18,
            letterSpacing: "0.04em",
            fontWeight: 600,
          }}
        >
          Гавань · {port.name}
        </h2>
        <div
          style={{
            color: G.inkDim,
            fontSize: 11,
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            marginBottom: 18,
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <span>Рынок</span>
          <span>·</span>
          <b style={{ color: G.gold }}>{player.gold}</b>
          <CoinIcon size={11} />
          <span>·</span>
          <b style={{ color: G.gold }}>{player.hold.length}</b>
          <span>/{player.holdCap} трюм</span>
        </div>

        <div style={headRow}>
          <span />
          <span>Товар</span>
          <span>Цена</span>
          <span>В трюме</span>
          <span />
          <span>Купить</span>
          <span>Продать</span>
        </div>

        {goods.map((g) => {
          const price = port.prices[g.id];
          const owned = holdCounts[g.id] ?? 0;
          const canBuy =
            player.gold >= price && player.hold.length < player.holdCap;
          const canSell = owned > 0;

          return (
            <div key={g.id} style={tradeRow}>
              <span>{g.icon}</span>
              <span>{g.name}</span>
              <span
                style={{
                  color: G.gold,
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                {price} <CoinIcon />
              </span>
              <span style={{ color: G.inkDim }}>×{owned}</span>
              <span />
              <TBtn disabled={!canBuy} onClick={() => game.tradeBuy(g.id)}>
                КУПИТЬ
              </TBtn>
              <TBtn disabled={!canSell} onClick={() => game.tradeSell(g.id)}>
                ПРОДАТЬ
              </TBtn>
            </div>
          );
        })}

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 18,
          }}
        >
          <div
            style={{ display: "flex", gap: 18, fontSize: 12, color: G.inkDim }}
          >
            <span>
              Корпус <b style={{ color: G.gold }}>{Math.round(player.hull)}%</b>
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
              Ремонт{" "}
              <b
                style={{
                  color: G.gold,
                  display: "flex",
                  alignItems: "center",
                  gap: 3,
                }}
              >
                {ECONOMY.repairCost} <CoinIcon size={12} />
              </b>
            </span>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              style={{
                ...btn,
                opacity:
                  player.gold < ECONOMY.repairCost || player.hull >= PLAYER.maxHull ? 0.4 : 1,
                cursor:
                  player.gold < ECONOMY.repairCost || player.hull >= PLAYER.maxHull
                    ? "not-allowed"
                    : "pointer",
              }}
              disabled={player.gold < ECONOMY.repairCost || player.hull >= PLAYER.maxHull}
              onClick={() => game.repair()}
            >
              Починить (R)
            </button>
            <button style={btnPrimary} onClick={() => game.undock()}>
              Отчалить (Esc)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
});

function TBtn({
  children,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        background: "transparent",
        border: `1px solid ${G.panelLine}`,
        color: G.ink,
        padding: "4px 0",
        borderRadius: 3,
        fontFamily: "inherit",
        fontSize: 11,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.25 : 1,
        letterSpacing: "0.05em",
        transition: "all .12s",
      }}
    >
      {children}
    </button>
  );
}

export { TradeModal };
