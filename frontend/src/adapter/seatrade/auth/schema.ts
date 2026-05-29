import type { RequestInput } from '@/library/api'
import type { ITokens } from '@/adapter/types'

export const schema = {
  register: {
    url: 'auth/register',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { username: string; password: string }>,
    response: undefined as unknown as ITokens,
  },

  login: {
    url: 'auth/login',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { username: string; password: string }>,
    response: undefined as unknown as ITokens,
  },

  refresh: {
    url: 'auth/refresh',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { refresh_token: string }>,
    response: undefined as unknown as ITokens,
  },

  logout: {
    url: 'auth/logout',
    method: 'post' as const,
    request: undefined as unknown as RequestInput<never, never, { refresh_token: string }>,
    response: undefined as unknown as void,
  },
}
