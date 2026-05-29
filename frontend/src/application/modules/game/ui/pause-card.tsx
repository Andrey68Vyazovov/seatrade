import { G, kbd } from '../theme'

function PauseCard() {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: G.overlay, zIndex: 25, backdropFilter: 'blur(3px)' }}>
      <div style={{ textAlign: 'center' }}>
        <h2 style={{ fontSize: 38, letterSpacing: '0.32em', margin: '0 0 6px', color: G.gold, fontWeight: 300 }}>
          ПАУЗА
        </h2>
        <p style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.25em', textTransform: 'uppercase', margin: 0 }}>
          Нажмите{' '}
          <span style={{ ...kbd, marginRight: 4 }}>
            P
          </span>
          чтобы продолжить
        </p>
      </div>
    </div>
  )
}

export { PauseCard }
