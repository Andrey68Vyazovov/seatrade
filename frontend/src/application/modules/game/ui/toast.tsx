import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

import { adapter } from '@/adapter/adapter'
import { TOAST_KIND } from '@/adapter/types'

import { G } from '../theme'

const Toast = observer(() => {
  const toast = adapter.toast.current
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    if (!toast) { setVisible(false); return }
    setVisible(true)
    const t = setTimeout(() => setVisible(false), 1800)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toast?.id])

  if (!toast) return null

  const color = toast.kind === TOAST_KIND.Gold ? G.gold : toast.kind === TOAST_KIND.Danger ? G.danger : G.ink

  return (
    <div style={{
      position:      'absolute',
      top:           visible ? 48 : 42,
      left:          '50%',
      transform:     'translateX(-50%)',
      background:    G.panel,
      border:        `1px solid ${G.panelLine}`,
      padding:       '6px 14px',
      borderRadius:  3,
      fontSize:      11,
      letterSpacing: '0.1em',
      color,
      opacity:       visible ? 1 : 0,
      transition:    'opacity .3s, top .3s',
      pointerEvents: 'none',
      whiteSpace:    'nowrap',
      zIndex:        10,
    }}>
      {toast.message}
    </div>
  )
})

export { Toast }
