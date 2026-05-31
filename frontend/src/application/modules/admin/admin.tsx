import { useNavigate } from 'react-router'

import { routes } from '@/application/core'
import { tokenStorage } from '@/application/core/token-storage'
import { G, outerWrap, btn } from '@/application/modules/game/theme'

function AdminPage() {
  const navigate = useNavigate()

  const handleLogout = () => {
    tokenStorage.clearAdmin()
    navigate(routes.auth.path, { replace: true })
  }

  return (
    <div style={outerWrap}>
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          padding: '0 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 32,
        }}
      >
        <header
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${G.panelLine}`,
            paddingBottom: 20,
          }}
        >
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 26,
                fontWeight: 700,
                letterSpacing: '0.16em',
                textTransform: 'uppercase',
                color: G.gold,
              }}
            >
              Адмиралтейство
            </h1>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: G.inkDim,
              }}
            >
              Панель управления
            </p>
          </div>

          <button style={{ ...btn, fontSize: 11 }} onClick={handleLogout}>
            Выйти
          </button>
        </header>

        <main
          style={{
            minHeight: 400,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: `1px dashed ${G.panelLine}`,
            borderRadius: 6,
            color: G.inkDim,
            fontSize: 13,
            letterSpacing: '0.08em',
          }}
        >
          Контент появится здесь
        </main>
      </div>
    </div>
  )
}

export { AdminPage }
