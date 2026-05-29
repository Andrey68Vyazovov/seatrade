import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import { G, panel, h4 } from '../theme'
import { MARKET_VIEW_RANGE } from '@/adapter/seatrade/game/constants'
import { CoinIcon } from './coin-icon'
import { UserPanel } from './user-panel'

const HudRight = observer(() => {
  const game = adapter.game
  const { nearestPort } = game
  const inRange = nearestPort.dist < MARKET_VIEW_RANGE

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: 240, height: '100%' }}>

      <div style={{ ...panel }}>
        <div style={h4}>{inRange ? `Рынок · ${nearestPort.port.name}` : 'Рынок'}</div>

        {!inRange ? (
          <div style={{ color: G.inkDim, fontStyle: 'italic', fontSize: 11, textAlign: 'center', padding: '14px 0' }}>
            Подойдите к порту, чтобы увидеть цены.
          </div>
        ) : (
          game.goods.map(g => (
            <div key={g.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '4px 0', borderBottom: `1px dashed rgba(255,255,255,0.06)`, fontVariantNumeric: 'tabular-nums' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {g.icon} {g.name}
              </span>
              <span style={{ color: G.gold, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 3 }}>
                {nearestPort.port.prices[g.id]} <CoinIcon />
              </span>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: 'auto' }}>
        <UserPanel />
      </div>

    </div>
  )
})

export { HudRight }
