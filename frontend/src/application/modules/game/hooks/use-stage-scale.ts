import { useEffect, type RefObject } from 'react'

function useStageScale(stageRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const fit = () => {
      const el = stageRef.current
      if (!el) return
      el.style.transform = 'none'
      const rect = el.getBoundingClientRect()
      const s = Math.min(
        window.innerWidth  / (rect.width  + 24),
        window.innerHeight / (rect.height + 24),
        1,
      )
      el.style.transform = `scale(${s})`
    }
    fit()
    setTimeout(fit, 50)
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
}

export { useStageScale }
