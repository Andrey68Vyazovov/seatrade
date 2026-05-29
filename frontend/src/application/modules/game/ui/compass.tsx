import { G } from '../theme'

function Compass() {
  return (
    <div style={{
      position:       'absolute',
      bottom:         12,
      right:          12,
      width:          60,
      height:         60,
      border:         `1px solid ${G.panelLine}`,
      background:     G.panel,
      borderRadius:   '50%',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      pointerEvents:  'none',
    }}>
      <span style={{ position: 'absolute', top: 4, fontSize: 10, color: G.gold, letterSpacing: '0.2em' }}>N</span>
      <div style={{
        position:        'absolute',
        width:           2,
        height:          22,
        top:             8,
        background:      `linear-gradient(180deg, ${G.danger} 0 50%, ${G.ink} 50% 100%)`,
        transformOrigin: 'center bottom',
      }} />
    </div>
  )
}

export { Compass }
