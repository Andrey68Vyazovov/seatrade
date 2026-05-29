import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import { REPAIR_COST } from '@/adapter/seatrade/game/constants'
import { G, modalWrap, modal, btn, btnPrimary } from '../../theme'

const TradeModal = observer(() => {
  const game = adapter.game
  const { player, goods, nearestPort } = game
  const port = nearestPort.port

  const holdCounts: Record<string, number> = {}
  for (const id of player.hold) holdCounts[id] = (holdCounts[id] ?? 0) + 1

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, minWidth: 560 }}>

        <h2 style={{ margin: '0 0 4px', fontSize: 18, letterSpacing: '0.04em', fontWeight: 600 }}>
          {port.name} Harbour
        </h2>
        <div style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
          Market · <b style={{ color: G.gold }}>{player.gold}</b> gold · <b style={{ color: G.gold }}>{player.hold.length}</b>/{player.holdCap} hold
        </div>

        <div style={headRow}>
          <span /><span>Good</span><span>Price</span><span>Owned</span><span /><span>Action</span><span />
        </div>

        {goods.map(g => {
          const price   = port.prices[g.id]
          const owned   = holdCounts[g.id] ?? 0
          const canBuy  = player.gold >= price && player.hold.length < player.holdCap
          const canSell = owned > 0

          return (
            <div key={g.id} style={tradeRow}>
              <span>{g.icon}</span>
              <span>{g.name}</span>
              <span style={{ color: G.gold, fontWeight: 600 }}>{price}g</span>
              <span style={{ color: G.inkDim }}>×{owned}</span>
              <span />
              <TBtn disabled={!canBuy}  onClick={() => game.tradeBuy(g.id)}>BUY 1</TBtn>
              <TBtn disabled={!canSell} onClick={() => game.tradeSell(g.id)}>SELL 1</TBtn>
            </div>
          )
        })}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 }}>
          <div style={{ display: 'flex', gap: 18, fontSize: 12, color: G.inkDim }}>
            <span>Hull <b style={{ color: G.gold }}>{Math.round(player.hull)}%</b></span>
            <span>Repair <b style={{ color: G.gold }}>{REPAIR_COST}g</b></span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              style={{ ...btn, opacity: (player.gold < REPAIR_COST || player.hull >= 100) ? 0.4 : 1, cursor: (player.gold < REPAIR_COST || player.hull >= 100) ? 'not-allowed' : 'pointer' }}
              disabled={player.gold < REPAIR_COST || player.hull >= 100}
              onClick={() => game.repair()}
            >
              Repair (R)
            </button>
            <button style={btnPrimary} onClick={() => game.undock()}>
              Cast off (Esc)
            </button>
          </div>
        </div>

      </div>
    </div>
  )
})

function TBtn({ children, disabled, onClick }: { children: React.ReactNode; disabled: boolean; onClick: () => void }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      style={{
        background:    'transparent',
        border:        `1px solid ${G.panelLine}`,
        color:         G.ink,
        padding:       '4px 0',
        borderRadius:  3,
        fontFamily:    'inherit',
        fontSize:      11,
        cursor:        disabled ? 'not-allowed' : 'pointer',
        opacity:       disabled ? 0.25 : 1,
        letterSpacing: '0.05em',
        transition:    'all .12s',
      }}
    >
      {children}
    </button>
  )
}

const tradeRow: React.CSSProperties = {
  display:           'grid',
  gridTemplateColumns: '24px 1fr 70px 70px 50px 70px 70px',
  gap:               8,
  alignItems:        'center',
  padding:           '8px 0',
  borderBottom:      `1px solid ${G.panelLine}`,
  fontSize:          13,
  fontVariantNumeric: 'tabular-nums',
}

const headRow: React.CSSProperties = {
  ...tradeRow,
  fontSize:      10,
  color:         G.inkDim,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  paddingBottom: 6,
}

export { TradeModal }
