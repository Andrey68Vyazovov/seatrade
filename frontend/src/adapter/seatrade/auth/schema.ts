import type { EndpointSpec, RequestInput } from '@/library/api'
import type { ITokens } from '@/adapter/types'

export const schema = {
  register: {
    url: 'auth/register',
    method: 'post',
    request: undefined as RequestInput<never, never, { username: string; password: string }>,
    response: undefined as unknown as ITokens,
  } satisfies EndpointSpec,

  login: {
    url: 'auth/login',
    method: 'post',
    request: undefined as RequestInput<never, never, { username: string; password: string }>,
    response: undefined as unknown as ITokens,
  } satisfies EndpointSpec,

  refresh: {
    url: 'auth/refresh',
    method: 'post',
    request: undefined as RequestInput<never, never, { refresh_token: string }>,
    response: undefined as unknown as ITokens,
  } satisfies EndpointSpec,

  logout: {
    url: 'auth/logout',
    method: 'post',
    request: undefined as RequestInput<never, never, { refresh_token: string }>,
    response: undefined as unknown as void,
  } satisfies EndpointSpec,
}
