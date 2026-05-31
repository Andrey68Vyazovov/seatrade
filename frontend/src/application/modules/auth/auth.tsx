import { useState } from 'react'
import { useNavigate } from 'react-router'

import { useLoginMutation, useRegisterMutation } from './api/mutations'
import { routes } from '@/application/core'
import { G, outerWrap, btn, btnPrimary } from '@/application/modules/game/theme'

function AuthPage() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)

  const login = useLoginMutation()
  const register = useRegisterMutation()

  const mutation = mode === 'login' ? login : register

  const validate = () => {
    if (username.length <= 3) return 'Логин должен быть длиннее 3 символов'
    if (password.length <= 3) return 'Пароль должен быть длиннее 3 символов'
    return null
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const err = validate()
    if (err) { setLocalError(err); return }
    setLocalError(null)

    try {
      const tokens = await mutation.mutateAsync({ username, password })
      navigate(tokens.role === 'admin' ? routes.admin.path : routes.main.path)
    } catch {
      // error shown via mutation.error
    }
  }

  const serverError = mutation.error
    ? (mutation.error as { response?: { data?: { detail?: string } } })
        .response?.data?.detail ?? 'Ошибка сервера'
    : null

  const errorMsg = localError ?? serverError

  const inputStyle: React.CSSProperties = {
    width: '100%',
    background: 'rgba(255,255,255,0.06)',
    border: `1px solid ${G.panelLine}`,
    borderRadius: 3,
    color: G.ink,
    fontFamily: 'inherit',
    fontSize: 13,
    padding: '10px 12px',
    outline: 'none',
    boxSizing: 'border-box',
    letterSpacing: '0.03em',
  }

  return (
    <div style={outerWrap}>
      <div
        style={{
          background: 'rgba(4,60,72,0.88)',
          border: `1px solid ${G.panelLine}`,
          borderRadius: 8,
          padding: '36px 40px',
          width: 340,
          backdropFilter: 'blur(8px)',
          boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
          color: G.ink,
        }}
      >
        <h1
          style={{
            margin: '0 0 4px',
            fontSize: 22,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            fontWeight: 700,
            color: G.gold,
            textAlign: 'center',
          }}
        >
          Seatrade
        </h1>
        <p style={{ color: G.inkDim, fontSize: 11, textAlign: 'center', margin: '0 0 28px', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          {mode === 'login' ? 'Вход в аккаунт' : 'Новый капитан'}
        </p>

        <form onSubmit={handleSubmit} autoComplete="off" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div>
            <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: G.inkDim, display: 'block', marginBottom: 5 }}>
              Логин
            </label>
            <input
              style={inputStyle}
              value={username}
              onChange={e => { setUsername(e.target.value); setLocalError(null) }}
              autoComplete="off"
              spellCheck={false}
            />
          </div>

          <div>
            <label style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: G.inkDim, display: 'block', marginBottom: 5 }}>
              Пароль
            </label>
            <input
              type="password"
              style={inputStyle}
              value={password}
              onChange={e => { setPassword(e.target.value); setLocalError(null) }}
              autoComplete="off"
            />
          </div>

          {errorMsg && (
            <p style={{ margin: 0, fontSize: 11, color: G.danger, letterSpacing: '0.03em' }}>
              {errorMsg}
            </p>
          )}

          <button
            type="submit"
            style={{ ...btnPrimary, marginTop: 6, padding: '10px 0', fontSize: 12 }}
            disabled={mutation.isPending}
          >
            {mutation.isPending
              ? '...'
              : mode === 'login' ? 'ВОЙТИ' : 'ЗАРЕГИСТРИРОВАТЬСЯ'}
          </button>
        </form>

        <div style={{ marginTop: 20, textAlign: 'center' }}>
          <button
            style={{ ...btn, fontSize: 11, padding: '6px 12px', color: G.inkDim }}
            onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setLocalError(null); mutation.reset() }}
            type="button"
          >
            {mode === 'login' ? 'Нет аккаунта? Регистрация' : 'Уже есть аккаунт? Войти'}
          </button>
        </div>
      </div>
    </div>
  )
}

export { AuthPage }
