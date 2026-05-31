import { useNavigate } from 'react-router'
import { tokenStorage } from '@/application/core/token-storage'
import { routes } from '@/application/core/config/router-endpoints'
import { G } from '../theme'

function UserPanel() {
  const navigate = useNavigate()
  const username = tokenStorage.getUsername()
  const letter = username ? username[0].toUpperCase() : '?'

  const handleLogout = () => {
    tokenStorage.clearPlayer()
    navigate(routes.auth.path, { replace: true })
  }

  return (
    <div
      style={{
        display:        'flex',
        alignItems:     'center',
        justifyContent: 'space-between',
        gap:            10,
        background:     'rgba(4,60,72,0.72)',
        border:         `1px solid ${G.panelLine}`,
        borderRadius:   4,
        padding:        '8px 10px',
        backdropFilter: 'blur(4px)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <div
          style={{
            width:          32,
            height:         32,
            borderRadius:   '50%',
            background:     `linear-gradient(135deg, ${G.gold}, ${G.goldDim})`,
            display:        'flex',
            alignItems:     'center',
            justifyContent: 'center',
            fontSize:       14,
            fontWeight:     700,
            color:          '#1a1308',
            flexShrink:     0,
          }}
        >
          {letter}
        </div>
        <span style={{ fontSize: 11, color: G.ink, letterSpacing: '0.04em', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {username || '—'}
        </span>
      </div>

      <button
        onClick={handleLogout}
        title="Выйти"
        style={{
          background:    'transparent',
          border:        `1px solid ${G.panelLine}`,
          borderRadius:  3,
          color:         G.inkDim,
          fontSize:      10,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          padding:       '4px 8px',
          cursor:        'pointer',
          flexShrink:    0,
          transition:    'all .12s',
        }}
      >
        Выйти
      </button>
    </div>
  )
}

export { UserPanel }
