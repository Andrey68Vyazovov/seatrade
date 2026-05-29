const ACCESS_TOKEN_KEY = 'access_token'
const USERNAME_KEY = 'username'

export type AuthTokens = {
  access_token: string
}

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY)

export const getUsername = () => localStorage.getItem(USERNAME_KEY) ?? ''

export const setTokens = (tokens: AuthTokens, username?: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access_token)
  if (username) localStorage.setItem(USERNAME_KEY, username)
}

export const clearTokens = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(USERNAME_KEY)
}
