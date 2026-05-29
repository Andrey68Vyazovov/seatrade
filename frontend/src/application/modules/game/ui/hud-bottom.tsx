import { G, panel, kbd } from '../theme'

const keys: Array<{ key: string; label: string }> = [
  { key: 'WASD',  label: 'плыть'    },
  { key: 'D',     label: 'причалить' },
  { key: 'R',     label: 'починить' },
  { key: 'P',     label: 'пауза'    },
  { key: 'Esc',   label: 'закрыть'  },
]

function HudBottom() {
  return (
    <div style={{ ...panel, display: 'flex', gap: 18, fontSize: 11, color: G.inkDim, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', padding: '8px 18px' }}>
      {keys.map(({ key, label }) => (
        <span key={key}>
          <span style={{ ...kbd, display: 'inline-block', color: G.ink, marginRight: 4 }}>
            {key}
          </span>
          {label}
        </span>
      ))}
    </div>
  )
}

export { HudBottom }
