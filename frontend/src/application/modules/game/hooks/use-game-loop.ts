import { useEffect, useRef } from 'react'

function useGameLoop(
  onTick: (dt: number) => void,
  onDraw: (t: number) => void,
) {
  const tickRef = useRef(onTick)
  const drawRef = useRef(onDraw)
  tickRef.current = onTick
  drawRef.current = onDraw

  useEffect(() => {
    let rafId: number
    let lastTs = 0

    const loop = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000)
      lastTs = ts
      tickRef.current(dt)
      drawRef.current(ts)
      rafId = requestAnimationFrame(loop)
    }

    rafId = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(rafId)
  }, [])
}

export { useGameLoop }
