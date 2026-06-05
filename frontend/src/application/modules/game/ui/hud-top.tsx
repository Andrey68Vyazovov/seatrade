import { observer } from 'mobx-react-lite'

import { adapter } from '@/adapter/adapter'
import { PHASE } from '@/adapter/types'

import { G, panel } from '../theme'

const HudTop = observer(() => {
  const { player, phase, speed } = adapter.game

  const phaseLabel = phase === PHASE.Paused ? 'Пауза' : phase === PHASE.Docked ? 'В порту' : 'Скорость'
  const hullPct = Math.max(0, Math.round(player.hull))
  const hullColor = hullPct > 60 ? G.ok : hullPct > 30 ? G.gold : G.danger

  return (
    <div style={{ ...panel, display: 'flex', alignItems: 'center', gap: 24, justifyContent: 'center', height: 40 }}>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{ fontSize: 18, fontWeight: 600, color: G.gold, lineHeight: 1 }}>
          {Math.max(0, player.gold)}
        </span>
        <span style={{ color: G.inkDim, fontSize: 10, letterSpacing: '0.15em' }}>ЗОЛОТО</span>
      </div>

      <div style={{ width: 1, height: 22, background: G.panelLine }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ color: G.inkDim, fontSize: 10, letterSpacing: '0.15em' }}>КОРПУС</span>
        <div style={{ width: 160, height: 6, background: G.surfaceLine, borderRadius: 2, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${hullPct}%`, background: `linear-gradient(90deg, ${hullColor}, ${G.gold})`, transition: 'width .25s' }} />
        </div>
        <span style={{ color: G.inkDim, fontSize: 12, minWidth: 36, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
          {hullPct}%
        </span>
      </div>

      <div style={{ width: 1, height: 22, background: G.panelLine }} />

      <div style={{ display: 'flex', alignItems: 'center', color: phase === PHASE.Paused ? G.gold : G.inkDim, fontSize: 11, letterSpacing: '0.18em', textTransform: 'uppercase' }}>
        {phaseLabel}
        {phase === PHASE.Playing && (
          <span style={{ color: G.inkDim, marginLeft: 6 }}>· {speed.toFixed(1)}</span>
        )}
      </div>

    </div>
  )
})

export { HudTop }
