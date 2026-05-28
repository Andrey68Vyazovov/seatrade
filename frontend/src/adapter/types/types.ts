export type ResourceStatus = 'idle' | 'loading' | 'ready' | 'error'

export type ResourceState<T, E = unknown> = {
  data: T | null
  status: ResourceStatus
  error: E | null
}

export type ITokens = {
  access_token: string
  refresh_token: string
  token_type: string
}

export type IUser = {
  id: string
  username: string
  email?: string
  avatar?: string
  role?: 'user' | 'guest'
  created_at: string
}

export type AuthCredentialsInput = {
  username: string
  password: string
}

export type RefreshTokensInput = {
  refresh_token: string
}

export type UpdatePasswordInput = {
  old_password: string
  new_password: string
}
