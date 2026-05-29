import { forwardRef } from 'react'
import { GAME_W, GAME_H } from '@/adapter/seatrade/game/constants'

const GameCanvas = forwardRef<HTMLCanvasElement>(function GameCanvas(_, ref) {
  return (
    <canvas
      ref={ref}
      width={GAME_W}
      height={GAME_H}
      style={{ display: 'block', width: GAME_W, height: GAME_H }}
    />
  )
})

export { GameCanvas }
