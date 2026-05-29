import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import type { PirateEventChoice } from '@/adapter/types'
import { G, modalWrap, modal } from '../../theme'

const PirateEventModal = observer(() => {
  const game = adapter.game
  const canBribe = game.player.gold >= 50

  const resolve = (choice: PirateEventChoice) => game.resolvePirateEvent(choice)

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, maxWidth: 480 }}>

        <h2 style={{ margin: '0 0 4px', fontSize: 18, color: G.danger }}>⚑ Pirates!</h2>
        <div style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
          A black sail closes in. Choose your move.
        </div>
        <p style={{ color: G.inkDim, fontSize: 12, lineHeight: 1.6, margin: 0 }}>
          They circle your ship, blades drawn. You have a few breaths to decide.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 18 }}>

          <ChoiceBtn onClick={() => resolve('fight')}>
            FIGHT
            <small>50% lose 40% cargo</small>
          </ChoiceBtn>

          <ChoiceBtn onClick={() => resolve('bribe')} disabled={!canBribe}>
            BRIBE
            <small>pay 50g</small>
          </ChoiceBtn>

          <ChoiceBtn onClick={() => resolve('flee')}>
            FLEE
            <small>70% lose 20% cargo</small>
          </ChoiceBtn>

        </div>
      </div>
    </div>
  )
})

function ChoiceBtn({ children, onClick, disabled }: { children: React.ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        background:     'transparent',
        border:         `1px solid ${G.panelLine}`,
        color:          disabled ? G.inkDim : G.ink,
        padding:        '14px 8px',
        borderRadius:   3,
        fontFamily:     'inherit',
        fontSize:       11,
        letterSpacing:  '0.15em',
        textTransform:  'uppercase',
        cursor:         disabled ? 'not-allowed' : 'pointer',
        opacity:        disabled ? 0.4 : 1,
        display:        'flex',
        flexDirection:  'column',
        alignItems:     'center',
        gap:            4,
        transition:     'all .12s',
      }}
    >
      {children}
    </button>
  )
}

export { PirateEventModal }
