import { G, panel } from '../theme'

const keys: Array<{ key: string; label: string }> = [
  { key: 'WASD',  label: 'sail'   },
  { key: 'D',     label: 'dock'   },
  { key: 'R',     label: 'repair' },
  { key: 'P',     label: 'pause'  },
  { key: 'Esc',   label: 'close'  },
]

function HudBottom() {
  return (
    <div style={{ ...panel, display: 'flex', gap: 18, fontSize: 11, color: G.inkDim, alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', padding: '8px 18px' }}>
      {keys.map(({ key, label }) => (
        <span key={key}>
          <span style={{ display: 'inline-block', border: `1px solid ${G.panelLine}`, background: 'rgba(255,255,255,0.04)', padding: '2px 6px', borderRadius: 3, color: G.ink, fontFamily: 'ui-monospace, Menlo, monospace', fontSize: 10, marginRight: 4 }}>
            {key}
          </span>
          {label}
        </span>
      ))}
    </div>
  )
}

export { HudBottom }
