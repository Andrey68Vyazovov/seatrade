import Mitt from '@/library/models/mitt'

import type {
  AuthCredentialsInput,
  ITokens,
  IUser,
  UpdatePasswordInput,
} from './types'

export type Events = {
  'auth.register': (input: AuthCredentialsInput) => Promise<ITokens>
  'auth.login': (input: AuthCredentialsInput) => Promise<ITokens>
  'auth.refresh': () => Promise<ITokens>
  'auth.logout': () => Promise<void>

  'user.read': () => Promise<IUser>
  'user.update': (input: UpdatePasswordInput) => Promise<IUser>
  'user.delete': () => Promise<void>
}

const mitt = new Mitt<Events>()

export { mitt }
