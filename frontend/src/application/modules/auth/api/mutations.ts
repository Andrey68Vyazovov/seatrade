import { useMutation } from '@tanstack/react-query'

import { mitt } from '@/adapter/events'
import { tokenStorage } from '@/application/core/token-storage'

import type { AuthCredentialsInput } from '@/adapter/types'

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.login', input),
    onSuccess: (tokens, input) => {
      if (tokens.role === 'admin') {
        tokenStorage.setAdmin(tokens.access_token)
      } else {
        tokenStorage.setPlayer(tokens.access_token, input.username)
      }
    },
  })

export const useRegisterMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.register', input),
    onSuccess: (tokens, input) => tokenStorage.setPlayer(tokens.access_token, input.username),
  })

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: async () => {},
    onSuccess: () => tokenStorage.clearPlayer(),
  })
