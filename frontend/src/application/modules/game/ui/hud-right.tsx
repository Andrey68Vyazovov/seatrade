import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import { G, panel, h4 } from '../theme'
import { MARKET_VIEW_RANGE } from '@/adapter/seatrade/game/constants'

const HudRight = observer(() => {
  const game = adapter.game
  const { nearestPort } = game
  const inRange = nearestPort.dist < MARKET_VIEW_RANGE

  return (
    <div style={{ ...panel, width: 240 }}>
      <div style={h4}>{inRange ? `${nearestPort.port.name} Market` : 'Market Prices'}</div>

      {!inRange ? (
        <div style={{ color: G.inkDim, fontStyle: 'italic', fontSize: 11, textAlign: 'center', padding: '14px 0' }}>
          Approach a port to see its market.
        </div>
      ) : (
        game.goods.map(g => (
          <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: `1px dashed rgba(255,255,255,0.06)`, fontVariantNumeric: 'tabular-nums' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {g.icon} {g.name}
            </span>
            <span style={{ color: G.gold, fontWeight: 600 }}>
              {nearestPort.port.prices[g.id]}g
            </span>
          </div>
        ))
      )}
    </div>
  )
})

export { HudRight }
