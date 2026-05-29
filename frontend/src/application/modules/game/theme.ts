import type { CSSProperties } from 'react'

export const G = {
  ink:       '#f4f1ea',
  inkDim:    '#a9b4be',
  gold:      'oklch(0.78 0.12 85)',
  goldDim:   'oklch(0.62 0.10 85)',
  danger:    'oklch(0.65 0.18 25)',
  ok:        'oklch(0.72 0.13 145)',
  panel:     'rgba(8,18,28,0.78)',
  panelLine: 'rgba(255,255,255,0.08)',
} as const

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
  background:   G.gold,
  color:        '#1a1308',
  borderColor:  G.gold,
}

export const btnDanger: CSSProperties = {
  ...btn,
}

export const modalWrap: CSSProperties = {
  position:       'absolute',
  inset:          0,
  background:     'rgba(2,8,14,0.55)',
  display:        'flex',
  alignItems:     'center',
  justifyContent: 'center',
  backdropFilter: 'blur(2px)',
}

export const modal: CSSProperties = {
  background:  G.panel,
  border:      `1px solid ${G.panelLine}`,
  borderRadius: 6,
  padding:     '22px 26px',
  minWidth:    380,
  maxWidth:    560,
  color:       G.ink,
  boxShadow:   '0 20px 60px rgba(0,0,0,0.6)',
}
