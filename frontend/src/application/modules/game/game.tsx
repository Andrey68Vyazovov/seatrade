import { useEffect, useRef } from 'react'
import { observer } from 'mobx-react-lite'

import { adapter } from '@/adapter/adapter'
import { render } from './canvas/renderers'
import { GameCanvas } from './canvas/game-canvas'
import { useKeyboard } from './hooks/use-keyboard'
import { useGameLoop } from './hooks/use-game-loop'
import { useStageScale } from './hooks/use-stage-scale'

import { HudTop }    from './ui/hud-top'
import { HudLeft }   from './ui/hud-left'
import { HudRight }  from './ui/hud-right'
import { HudBottom } from './ui/hud-bottom'

import { TitleCard }        from './ui/title-card'
import { PauseCard }        from './ui/pause-card'
import { DockHint }         from './ui/dock-hint'
import { Toast }            from './ui/toast'
import { Compass }          from './ui/compass'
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
      if (k === 'd' && game.phase === 'playing' && game.canDock) game.dock()
      if (k === 'r' && game.phase === 'playing' && game.canDock) game.repair()
      if (k === 'p' && game.phase !== 'docked') game.togglePause()
      if (k === 'escape') {
        if (game.phase === 'docked')  game.undock()
        if (game.phase === 'paused')  game.togglePause()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div style={outerStyle}>
      <div ref={stageRef} style={stageStyle}>

        <div style={{ gridArea: 'top' }}>
          <HudTop />
        </div>

        <div style={{ gridArea: 'left' }}>
          <HudLeft />
        </div>

        <div style={canvasWrap}>
          <GameCanvas ref={canvasRef} />
          <Compass />
          <Toast />
          <DockHint />

          {game.phase === 'title'        && <TitleCard onStart={() => game.start()} />}
          {game.phase === 'paused'       && <PauseCard />}
          {game.phase === 'docked'       && <TradeModal />}
          {game.phase === 'pirate-event' && <PirateEventModal />}
          {(game.phase === 'win' || game.phase === 'lose') && <EndgameModal kind={game.phase} />}
        </div>

        <div style={{ gridArea: 'right' }}>
          <HudRight />
        </div>

        <div style={{ gridArea: 'bottom' }}>
          <HudBottom />
        </div>

      </div>
    </div>
  )
})

const outerStyle: React.CSSProperties = {
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  minHeight:      '100vh',
  overflow:       'hidden',
  background:     'radial-gradient(ellipse at 50% 40%, #102434 0%, #05101a 70%)',
}

const stageStyle: React.CSSProperties = {
  display:             'grid',
  gridTemplateColumns: '220px 880px 240px',
  gridTemplateRows:    'auto 660px auto',
  gridTemplateAreas:   '". top ." "left canvas right" ". bottom ."',
  gap:                 12,
  padding:             14,
  background:          'rgba(5,16,26,0.6)',
  borderRadius:        8,
}

const canvasWrap: React.CSSProperties = {
  gridArea:    'canvas',
  position:    'relative',
  width:       880,
  height:      660,
  borderRadius: 6,
  overflow:    'hidden',
  boxShadow:   '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
}

export { GamePage }
