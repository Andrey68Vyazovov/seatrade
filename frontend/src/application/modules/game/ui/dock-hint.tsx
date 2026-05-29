import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import { G } from '../theme'

const DockHint = observer(() => {
  const { canDock, nearestPort } = adapter.game
  if (!canDock) return null

  const { port } = nearestPort
  return (
    <div style={{
      position:      'absolute',
      left:          port.x - 60,
      top:           port.y - 70,
      background:    G.panel,
      border:        `1px solid ${G.gold}`,
      color:         G.gold,
      padding:       '4px 10px',
      borderRadius:  3,
      fontSize:      10,
      letterSpacing: '0.18em',
      textTransform: 'uppercase',
      pointerEvents: 'none',
      animation:     'g-pulse 1.4s ease-in-out infinite',
    }}>
      Press D to dock
    </div>
  )
})

export { DockHint }
