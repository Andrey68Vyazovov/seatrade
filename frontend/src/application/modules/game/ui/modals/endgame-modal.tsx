import { adapter } from '@/adapter/adapter'
import { G, modalWrap, modal, btnPrimary } from '../../theme'

interface EndgameModalProps {
  kind: 'win' | 'lose'
}

function EndgameModal({ kind }: EndgameModalProps) {
  const { player } = adapter.game
  const isWreck = player.hull <= 0
  const title   = kind === 'win' ? 'Легенда' : isWreck ? 'Кораблекрушение' : 'Провал'
  const reason  = isWreck
    ? 'Корабль пошёл ко дну.'
    : 'Казна пуста, а трюм пуст. Торговать нечем.'

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, textAlign: 'center', padding: '40px 26px' }}>

        <h2 style={{ fontSize: 32, letterSpacing: '0.1em', margin: '0 0 8px', textTransform: 'uppercase', color: kind === 'win' ? G.gold : G.danger }}>
          {title}
        </h2>

        <p style={{ color: G.inkDim, margin: '0 0 22px' }}>
          {kind === 'win'
            ? '5 000 золота нажито. Моря помнят твоё имя.'
            : reason}
        </p>

        <button
          style={{ ...btnPrimary, fontSize: 13, padding: '10px 28px' }}
          onClick={() => adapter.game.reset()}
        >
          {kind === 'win' ? 'Снова в море' : 'Попробовать снова'}
        </button>

      </div>
    </div>
  )
}

export { EndgameModal }
