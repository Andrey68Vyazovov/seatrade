import type { CSSProperties } from 'react'

// ── Palette tokens ───────────────────────────────────────────────
export const G = {
  // text
  ink:         'var(--color-ink)',
  inkDim:      'var(--color-ink-dim)',
  // accents
  gold:        'var(--color-gold)',
  goldDim:     'var(--color-gold-dim)',
  danger:      'var(--color-danger)',
  ok:          'var(--color-ok)',
  // panels
  panel:       'var(--color-panel)',
  panelLine:   'var(--color-panel-line)',
  // surfaces (slot / kbd / progress track)
  surface:     'var(--color-surface)',
  surfaceLine: 'var(--color-surface-line)',
  // full-screen overlays (title / pause)
  overlay:     'var(--color-overlay)',
  // stage grid background
  stageBg:     'rgba(4,30,40,0.65)',
} as const

// ── Canvas color tokens (used in renderers.ts) ───────────────────
export const C = {
  // sea
  seaTop:       '#0a7a8a',
  seaMid:       '#085e6e',
  seaBot:       '#064a58',
  wave:         '#aaf0f8',
  grid:         '#ffffff',
  // port
  portOuter:    '#0d4f5c',
  portInner:    '#156070',
  portPaving:   '#caa66b',
  portMast:     '#3b2a1d',
  portFlagDim:  '#d8c69a',
  portFlagNear: 'oklch(0.78 0.12 85)',
  portLabelDim: '#cdd6df',
  portLabelNear:'#ffffff',
  dockRange:    'oklch(0.78 0.12 85)',
  // player ship
  shipWake:     'rgba(255,255,255,0.10)',
  shipHull:     '#7a5b3a',
  shipSail:     '#f4f1ea',
  shipMast:     '#3a2a1c',
  // pirate ship
  pirateHull:   '#1a1310',
  pirateDeck:   '#0a0807',
  pirateFlag:   '#f4f1ea',
  pirateRange:  'oklch(0.65 0.18 25)',
  // typography
  portFont:     '600 11px Helvetica, Arial',
} as const

// ── Shared style objects ─────────────────────────────────────────
export const panel: CSSProperties = {
  background:     G.panel,
  border:         `1px solid ${G.panelLine}`,
  color:          G.ink,
  padding:        '10px 12px',
  borderRadius:   4,
  backdropFilter: 'blur(4px)',
  fontSize:       12,
  letterSpacing:  '0.02em',
}

export const h4: CSSProperties = {
  margin:        '0 0 6px',
  fontSize:      10,
  fontWeight:    600,
  letterSpacing: '0.18em',
  color:         G.gold,
  textTransform: 'uppercase',
}

export const kbd: CSSProperties = {
  display:      'inline-block',
  border:       `1px solid ${G.surfaceLine}`,
  background:   G.surface,
  padding:      '2px 6px',
  borderRadius: 3,
  fontFamily:   'ui-monospace, Menlo, monospace',
  fontSize:     10,
  marginRight:  6,
}

export const slot: CSSProperties = {
  background:   G.surface,
  border:       `1px solid ${G.surfaceLine}`,
  borderRadius: 3,
  padding:      '6px 4px',
  textAlign:    'center',
  fontSize:     11,
}

export const btn: CSSProperties = {
  background:    'transparent',
  border:        `1px solid ${G.panelLine}`,
  color:         G.ink,
  padding:       '8px 18px',
  borderRadius:  3,
  fontFamily:    'inherit',
  fontSize:      11,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  cursor:        'pointer',
  transition:    'all .12s',
}

export const btnPrimary: CSSProperties = {
  ...btn,
  background:  G.gold,
  color:       '#1a1308',
  borderColor: G.gold,
}

export const btnDanger: CSSProperties = {
  ...btn,
}

export const modalWrap: CSSProperties = {
  position:       'absolute',
  inset:          0,
  background:     'rgba(2,40,50,0.60)',
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  backdropFilter: 'blur(2px)',
}

export const modal: CSSProperties = {
  background:   G.panel,
  border:       `1px solid ${G.panelLine}`,
  borderRadius: 6,
  padding:      '22px 26px',
  minWidth:     380,
  maxWidth:     560,
  color:        G.ink,
  boxShadow:    '0 20px 60px rgba(0,0,0,0.6)',
}

// Outer page wrapper (the sea-gradient background behind the stage)
export const outerWrap: CSSProperties = {
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  minHeight:      '100vh',
  overflow:       'hidden',
  background:     `radial-gradient(ellipse at 50% 40%, ${C.seaTop} 0%, #043848 70%)`,
}
