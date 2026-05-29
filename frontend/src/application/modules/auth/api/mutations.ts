import { useMutation } from '@tanstack/react-query'

import { mitt } from '@/adapter/events'
import { setTokens, clearTokens } from '@/application/core'

import type { AuthCredentialsInput } from '@/adapter/types'

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.login', input),
    onSuccess: (tokens, input) => setTokens(tokens, input.username),
  })

export const useRegisterMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.register', input),
    onSuccess: (tokens, input) => setTokens(tokens, input.username),
  })

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: async () => {},
    onSuccess: () => clearTokens(),
  })
