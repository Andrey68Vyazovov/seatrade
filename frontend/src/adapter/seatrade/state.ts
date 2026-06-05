import type { ResourceState } from '@/adapter/types'
import type { IError } from '@/library/api'

export const createResourceState = <T>(data: T | null = null): ResourceState<T, IError> => ({
  data,
  status: data === null ? 'idle' : 'ready',
  error: null,
})
