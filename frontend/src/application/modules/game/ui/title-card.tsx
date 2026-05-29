import { G, btnPrimary } from '../theme'

interface TitleCardProps {
  onStart: () => void
}

function TitleCard({ onStart }: TitleCardProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(2,8,14,0.70)', zIndex: 30 }}>
      <div style={{ textAlign: 'center', maxWidth: 520, padding: 30, color: G.ink }}>

        <h1 style={{ fontSize: 42, letterSpacing: '0.18em', margin: '0 0 6px', fontWeight: 300 }}>
          SEA<b style={{ color: G.gold, fontWeight: 600 }}>TRADE</b>
        </h1>

        <div style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.25em', textTransform: 'uppercase', marginBottom: 30 }}>
          Master of the Seas · 1612
        </div>

        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          Four ports. Five goods. Three pirates that won't stop hunting.
        </p>
        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          Buy low, sail far, sell high. Reach{' '}
          <b style={{ color: G.gold }}>5,000 gold</b> to retire a legend.
        </p>
        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          <Kbd>WASD</Kbd> sail &nbsp; <Kbd>D</Kbd> dock &nbsp; <Kbd>R</Kbd> repair
        </p>

        <button
          style={{ ...btnPrimary, marginTop: 24, fontSize: 13, padding: '10px 28px' }}
          onClick={onStart}
        >
          Set Sail
        </button>

      </div>
    </div>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return (
    <span style={{ display: 'inline-block', border: '1px solid rgba(255,255,255,0.12)', background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: 3, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 10, marginRight: 6 }}>
      {children}
    </span>
  )
}

export { TitleCard }
