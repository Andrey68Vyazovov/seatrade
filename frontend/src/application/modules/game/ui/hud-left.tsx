import { observer } from "mobx-react-lite";
import { adapter } from "@/adapter/adapter";
import { G, panel, h4, slot } from "../theme";

const HudLeft = observer(() => {
  const game = adapter.game;
  const { player } = game;

  const holdCounts: Record<string, number> = {};
  for (const id of player.hold) holdCounts[id] = (holdCounts[id] ?? 0) + 1;

  const filledGoods = game.goods.filter((g) => holdCounts[g.id]);
  const emptySlots = Math.max(0, 3 - filledGoods.length);

  return (
    <div style={{ ...panel, width: 220 }}>
      <div style={h4}>Cargo Hold</div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 6,
        }}
      >
        {filledGoods.map((g) => (
          <div key={g.id} style={slot}>
            <span style={{ display: "block", fontSize: 14, lineHeight: 1.2 }}>
              {g.icon}
            </span>
            <span
              style={{
                display: "block",
                fontSize: 9,
                color: G.inkDim,
                letterSpacing: "0.05em",
              }}
            >
              {g.name}
            </span>
            <span
              style={{
                display: "block",
                color: G.gold,
                fontVariantNumeric: "tabular-nums",
                marginTop: 2,
                fontWeight: 600,
              }}
            >
              ×{holdCounts[g.id]}
            </span>
          </div>
        ))}
        {Array.from({ length: emptySlots }).map((_, i) => (
          <div key={i} style={{ ...slot, opacity: 0.5 }}>
            <span
              style={{
                display: "block",
                fontSize: 14,
                lineHeight: 1.2,
                color: G.inkDim,
              }}
            >
              ·
            </span>
            <span
              style={{
                display: "block",
                fontSize: 9,
                letterSpacing: "0.05em",
                color: G.inkDim,
              }}
            >
              empty
            </span>
            <span
              style={{
                display: "block",
                fontVariantNumeric: "tabular-nums",
                marginTop: 2,
                color: G.inkDim,
              }}
            >
              —
            </span>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 8,
          fontSize: 10,
          color: G.inkDim,
          textAlign: "right",
          letterSpacing: "0.1em",
        }}
      >
        {player.hold.length}/{player.holdCap} slots
      </div>
    </div>
  );
});

export { HudLeft };
