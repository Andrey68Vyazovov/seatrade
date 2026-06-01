const KEYS = {
  token:    'token',
  role:     'role',
  username: 'username',
} as const

export const tokenStorage = {
  get:         () => localStorage.getItem(KEYS.token),
  getRole:     () => localStorage.getItem(KEYS.role) as 'user' | 'admin' | null,
  getUsername: () => localStorage.getItem(KEYS.username) ?? '',

  set: (token: string, role: 'user' | 'admin', username?: string) => {
    localStorage.setItem(KEYS.token, token)
    localStorage.setItem(KEYS.role, role)
    if (username) localStorage.setItem(KEYS.username, username)
  },

  clear: () => {
    localStorage.removeItem(KEYS.token)
    localStorage.removeItem(KEYS.role)
    localStorage.removeItem(KEYS.username)
  },
}
