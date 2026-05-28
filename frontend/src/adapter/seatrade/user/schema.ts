import type { EndpointSpec, RequestInput } from '@/library/api'
import type { IUser } from '@/adapter/types'

export const schema = {
  read: {
    url: 'users/me',
    method: 'get',
    request: undefined as RequestInput,
    response: undefined as unknown as IUser,
  } satisfies EndpointSpec,

  update: {
    url: 'users/me',
    method: 'patch',
    request: undefined as RequestInput<never, never, { old_password: string; new_password: string }>,
    response: undefined as unknown as IUser,
  } satisfies EndpointSpec,

  delete: {
    url: 'users/me',
    method: 'delete',
    request: undefined as RequestInput,
    response: undefined as unknown as void,
  } satisfies EndpointSpec,
}
