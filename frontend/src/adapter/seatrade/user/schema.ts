import type { RequestInput } from '@/library/api'
import type { IUser } from '@/adapter/types'

export const schema = {
  read: {
    url: 'users/me',
    method: 'get' as const,
    request: undefined as unknown as RequestInput,
    response: undefined as unknown as IUser,
  },

  update: {
    url: 'users/me',
    method: 'patch' as const,
    request: undefined as unknown as RequestInput<never, never, { old_password: string; new_password: string }>,
    response: undefined as unknown as IUser,
  },

  delete: {
    url: 'users/me',
    method: 'delete' as const,
    request: undefined as unknown as RequestInput,
    response: undefined as unknown as void,
  },
}
