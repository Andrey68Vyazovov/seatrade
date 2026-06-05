import { observer } from 'mobx-react-lite'

import { adapter } from '@/adapter/adapter'
import { ECONOMY } from '@/adapter/seatrade/game/config'

import { G, h4,panel } from '../theme'
import { CoinIcon } from './coin-icon'
import { UserPanel } from './user-panel'

const HudRight = observer(() => {
  const game = adapter.game
  const { nearestPort } = game
  const inRange = nearestPort.dist < ECONOMY.marketViewRange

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
