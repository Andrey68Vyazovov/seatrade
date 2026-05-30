import { forwardRef } from 'react'
import { WORLD } from '@/adapter/seatrade/game/constants'

const GameCanvas = forwardRef<HTMLCanvasElement>(function GameCanvas(_, ref) {
  return (
    <canvas
      ref={ref}
      width={WORLD.width}
      height={WORLD.height}
      style={{ display: 'block', width: WORLD.width, height: WORLD.height }}
    />
  )
})

export { GameCanvas }
