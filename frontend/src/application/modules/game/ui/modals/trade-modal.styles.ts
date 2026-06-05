import type { CSSProperties } from 'react'

import { G } from '../../theme'

export const tradeRow: CSSProperties = {
  display:             'grid',
  gridTemplateColumns: '24px 1fr 70px 70px 50px 70px 70px',
  gap:                 8,
  alignItems:          'center',
  padding:             '8px 0',
  borderBottom:        `1px solid ${G.panelLine}`,
  fontSize:            13,
  fontVariantNumeric:  'tabular-nums',
}

export const headRow: CSSProperties = {
  ...tradeRow,
  fontSize:      10,
  color:         G.inkDim,
  letterSpacing: '0.15em',
  textTransform: 'uppercase',
  paddingBottom: 6,
}
