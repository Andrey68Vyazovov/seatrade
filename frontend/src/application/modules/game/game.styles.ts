import type { CSSProperties } from 'react'

import { G } from './theme'

export const stageStyle: CSSProperties = {
  display:             'grid',
  gridTemplateColumns: '220px 880px 240px',
  gridTemplateRows:    'auto 660px auto',
  gridTemplateAreas:   '". top ." "left canvas right" ". bottom ."',
  gap:                 12,
  padding:             14,
  background:          G.stageBg,
  borderRadius:        8,
}

export const canvasWrap: CSSProperties = {
  gridArea:     'canvas',
  position:     'relative',
  width:        880,
  height:       660,
  borderRadius: 6,
  overflow:     'hidden',
  boxShadow:    '0 30px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04)',
}
