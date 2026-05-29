import { G, btnPrimary, kbd } from '../theme'

interface TitleCardProps {
  onStart: () => void
}

function TitleCard({ onStart }: TitleCardProps) {
  return (
    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', background: G.overlay, zIndex: 30 }}>
      <div style={{ textAlign: 'center', maxWidth: 520, padding: 30, color: G.ink }}>

        <h1 style={{ fontSize: 42, letterSpacing: '0.18em', margin: '0 0 6px', fontWeight: 300 }}>
          SEA<b style={{ color: G.gold, fontWeight: 600 }}>TRADE</b>
        </h1>

        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          Четыре порта. Пять товаров. Пираты, которые не дадут покоя.
        </p>
        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          Покупай дёшево, продавай дорого. Накопи{' '}
          <b style={{ color: G.gold }}>5 000 золота</b> и уйди в легенду.
        </p>
        <p style={{ color: G.inkDim, fontSize: 13, lineHeight: 1.7, margin: '10px 0' }}>
          <Kbd>WASD</Kbd> плыть &nbsp; <Kbd>D</Kbd> причалить &nbsp; <Kbd>R</Kbd> починить
        </p>

        <button
          style={{ ...btnPrimary, marginTop: 24, fontSize: 13, padding: '10px 28px' }}
          onClick={onStart}
        >
          Поднять паруса
        </button>

      </div>
    </div>
  )
}

function Kbd({ children }: { children: React.ReactNode }) {
  return <span style={kbd}>{children}</span>
}

export { TitleCard }
