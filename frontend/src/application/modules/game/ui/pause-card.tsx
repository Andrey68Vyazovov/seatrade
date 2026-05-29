import { G } from '../theme'

function PauseCard() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,8,14,0.70)', zIndex: 25, backdropFilter: 'blur(3px)' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 38, letterSpacing: '0.32em', margin: '0 0 6px', color: G.gold, fontWeight: 300 }}>
          PAUSED
        </h2>
        <p style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.25em', textTransform: 'uppercase', margin: 0 }}>
          Press{' '}
          <span style={{ border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: 3, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 10, margin: '0 4px' }}>
            P
          </span>
          to resume
        </p>
      </div>
    </div>
  )
}

export { PauseCard }
