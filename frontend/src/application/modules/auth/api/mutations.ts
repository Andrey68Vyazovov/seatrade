import { useMutation } from '@tanstack/react-query'

import { mitt } from '@/adapter/events'
import type { AuthCredentialsInput } from '@/adapter/types'
import { tokenStorage } from '@/application/core/token-storage'

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.login', input),
    onSuccess: (tokens, input) => {
      tokenStorage.set(
        tokens.access_token,
        tokens.role,
        tokens.role === 'user' ? input.username : undefined,
      )
    },
  })

export const useRegisterMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.register', input),
    onSuccess: (tokens, input) => tokenStorage.set(tokens.access_token, 'user', input.username),
  })

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: async () => {},
    onSuccess: () => tokenStorage.clear(),
  })
