import { adapter } from '@/adapter/adapter'
import { G, modalWrap, modal, btnPrimary } from '../../theme'

interface EndgameModalProps {
  kind: 'win' | 'lose'
}

function EndgameModal({ kind }: EndgameModalProps) {
  const { player } = adapter.game
  const reason = player.hull <= 0 ? 'Your hull is shattered.' : 'Your purse runs empty.'

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, textAlign: 'center', padding: '40px 26px' }}>

        <h2 style={{ fontSize: 32, letterSpacing: '0.1em', margin: '0 0 8px', textTransform: 'uppercase', color: kind === 'win' ? G.gold : G.danger }}>
          {kind === 'win' ? 'Legend' : 'Adrift'}
        </h2>

        <p style={{ color: G.inkDim, margin: '0 0 22px' }}>
          {kind === 'win'
            ? '5,000 gold earned. The seas know your name.'
            : reason}
        </p>

        <button
          style={{ ...btnPrimary, fontSize: 13, padding: '10px 28px' }}
          onClick={() => adapter.game.reset()}
        >
          {kind === 'win' ? 'Sail Again' : 'Try Again'}
        </button>

      </div>
    </div>
  )
}

export { EndgameModal }
