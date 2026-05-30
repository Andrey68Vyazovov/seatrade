import { useEffect, useRef } from 'react'
import { observer } from 'mobx-react-lite'

import { adapter } from '@/adapter/adapter'
import { PHASE } from '@/adapter/types'
import { render } from './canvas/renderers'
import { GameCanvas } from './canvas/game-canvas'
import { useKeyboard } from './hooks/use-keyboard'
import { useGameLoop } from './hooks/use-game-loop'
import { useStageScale } from './hooks/use-stage-scale'

import { outerWrap } from './theme'
import { stageStyle, canvasWrap } from './game.styles'
import { HudTop }    from './ui/hud-top'
import { HudLeft }   from './ui/hud-left'
import { HudRight }  from './ui/hud-right'
import { HudBottom } from './ui/hud-bottom'

import { TitleCard }        from './ui/title-card'
import { PauseCard }        from './ui/pause-card'
import { DockHint }         from './ui/dock-hint'
import { Toast }            from './ui/toast'
import { TradeModal }       from './ui/modals/trade-modal'
import { PirateEventModal } from './ui/modals/pirate-event-modal'
import { EndgameModal }     from './ui/modals/endgame-modal'

const GamePage = observer(() => {
  const stageRef  = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const keysRef   = useKeyboard()
  const game      = adapter.game

  useStageScale(stageRef)

  useGameLoop(
    (dt) => game.tick(dt, keysRef.current),
    (t) => {
      const ctx = canvasRef.current?.getContext('2d')
      if (!ctx) return
      render(ctx, game.player, game.ports, game.pirates, t)
    },
  )

  // Edge-triggered key actions (dock, repair, pause, close)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase()
      if (k === 'd' && game.phase === PHASE.Playing && game.canDock) game.dock()
      if (k === 'r' && game.phase === PHASE.Playing && game.canDock) game.repair()
      if (k === 'p' && game.phase !== PHASE.Docked) game.togglePause()
      if (k === 'escape') {
        if (game.phase === PHASE.Docked)  game.undock()
        if (game.phase === PHASE.Paused)  game.togglePause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div style={outerWrap}>
      <div ref={stageRef} style={stageStyle}>

        <div style={{ gridArea: 'top' }}>
          <HudTop />
        </div>

        <div style={{ gridArea: 'left' }}>
          <HudLeft />
        </div>

        <div style={canvasWrap}>
          <GameCanvas ref={canvasRef} />
          <Toast />
          <DockHint />

          {game.phase === PHASE.Title       && <TitleCard onStart={() => game.start()} />}
          {game.phase === PHASE.Paused      && <PauseCard />}
          {game.phase === PHASE.Docked      && <TradeModal />}
          {game.phase === PHASE.PirateEvent && <PirateEventModal />}
          {(game.phase === PHASE.Win || game.phase === PHASE.Lose) && <EndgameModal kind={game.phase} />}
        </div>

        <div style={{ gridArea: 'right', display: 'flex', flexDirection: 'column' }}>
          <HudRight />
        </div>

        <div style={{ gridArea: 'bottom' }}>
          <HudBottom />
        </div>

      </div>
    </div>
  )
})


export { GamePage }
