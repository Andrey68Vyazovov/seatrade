import type { AuthCredentialsInput, RefreshTokensInput } from '@/adapter/types'

export const toRegisterRequest = (input: AuthCredentialsInput) => ({
  username: input.username,
  password: input.password,
})

export const toLoginRequest = (input: AuthCredentialsInput) => ({
  username: input.username,
  password: input.password,
})

export const toRefreshRequest = (input: RefreshTokensInput) => ({
  refresh_token: input.refresh_token,
})
