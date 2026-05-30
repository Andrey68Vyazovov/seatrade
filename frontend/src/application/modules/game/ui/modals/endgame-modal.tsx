import { adapter } from '@/adapter/adapter'
import { PHASE } from '@/adapter/types'
import { G, modalWrap, modal, btnPrimary } from '../../theme'

type EndgameKind = typeof PHASE.Win | typeof PHASE.Lose

interface EndgameModalProps {
  kind: EndgameKind
}

function EndgameModal({ kind }: EndgameModalProps) {
  const { player } = adapter.game
  const isWreck = player.hull <= 0
  const isWin   = kind === PHASE.Win
  const title   = isWin ? 'Легенда' : isWreck ? 'Кораблекрушение' : 'Провал'
  const reason  = isWreck
    ? 'Корабль пошёл ко дну.'
    : 'Казна пуста, а трюм пуст. Торговать нечем.'

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, textAlign: 'center', padding: '40px 26px' }}>

        <h2 style={{ fontSize: 32, letterSpacing: '0.1em', margin: '0 0 8px', textTransform: 'uppercase', color: isWin ? G.gold : G.danger }}>
          {title}
        </h2>

        <p style={{ color: G.inkDim, margin: '0 0 22px' }}>
          {isWin
            ? '5 000 золота нажито. Моря помнят твоё имя.'
            : reason}
        </p>

        <button
          style={{ ...btnPrimary, fontSize: 13, padding: '10px 28px' }}
          onClick={() => adapter.game.reset()}
        >
          {isWin ? 'Снова в море' : 'Попробовать снова'}
        </button>

      </div>
    </div>
  )
}

export { EndgameModal }
