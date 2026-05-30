import { observer } from 'mobx-react-lite'
import { adapter } from '@/adapter/adapter'
import { PIRATE_CHOICE, type PirateEventChoice } from '@/adapter/types'
import { ENCOUNTER } from '@/adapter/seatrade/game/constants'
import { G, modalWrap, modal } from '../../theme'
import { CoinIcon } from '../coin-icon'

const PirateEventModal = observer(() => {
  const game = adapter.game
  const canBribe = game.player.gold >= ENCOUNTER.bribeCost

  const resolve = (choice: PirateEventChoice) => game.resolvePirateEvent(choice)

  return (
    <div style={modalWrap}>
      <div style={{ ...modal, maxWidth: 480 }}>

        <h2 style={{ margin: '0 0 4px', fontSize: 18, color: G.danger }}>⚑ Пираты!</h2>
        <div style={{ color: G.inkDim, fontSize: 11, letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 18 }}>
          Чёрный парус на горизонте. Выбирай.
        </div>
        <p style={{ color: G.inkDim, fontSize: 12, lineHeight: 1.6, margin: 0 }}>
          Они окружают корабль. Обнажены клинки. Несколько вздохов на решение.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 18 }}>

          <ChoiceBtn onClick={() => resolve(PIRATE_CHOICE.Fight)}>
            СРАЖАТЬСЯ
            <small>
              {Math.round(ENCOUNTER.fightLoseChance * 100)}% — потеря
              <br />{Math.round(ENCOUNTER.fightCargoLossPct * 100)}% груза
            </small>
          </ChoiceBtn>

          <ChoiceBtn onClick={() => resolve(PIRATE_CHOICE.Bribe)} disabled={!canBribe}>
            ОТКУПИТЬСЯ
            <small style={{ display: 'flex', alignItems: 'center', gap: 3 }}>заплатить {ENCOUNTER.bribeCost} <CoinIcon size={12} /></small>
          </ChoiceBtn>

          <ChoiceBtn onClick={() => resolve(PIRATE_CHOICE.Flee)}>
            УХОДИТЬ
            <small>
              {Math.round(ENCOUNTER.fleeLoseChance * 100)}% — потеря
              <br />{Math.round(ENCOUNTER.fleeCargoLossPct * 100)}% груза
            </small>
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
