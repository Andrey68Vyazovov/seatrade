import type { AuthCredentialsInput } from '@/adapter/types'

export const toRegisterRequest = (input: AuthCredentialsInput) => ({
  username: input.username,
  password: input.password,
})

export const toLoginRequest = (input: AuthCredentialsInput) => ({
  username: input.username,
  password: input.password,
})
