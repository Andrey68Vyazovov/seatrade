const KEYS = {
  access:   'access_token',
  admin:    'admin_token',
  username: 'username',
} as const

export const tokenStorage = {
  getAccess:   () => localStorage.getItem(KEYS.access),
  getAdmin:    () => localStorage.getItem(KEYS.admin),
  getUsername: () => localStorage.getItem(KEYS.username) ?? '',

  setPlayer: (token: string, username?: string) => {
    localStorage.setItem(KEYS.access, token)
    if (username) localStorage.setItem(KEYS.username, username)
  },
  setAdmin: (token: string) => {
    localStorage.setItem(KEYS.admin, token)
  },

  clearPlayer: () => {
    localStorage.removeItem(KEYS.access)
    localStorage.removeItem(KEYS.username)
  },
  clearAdmin: () => {
    localStorage.removeItem(KEYS.admin)
  },
}
