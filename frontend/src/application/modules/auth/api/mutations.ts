import { useMutation } from '@tanstack/react-query'

import { mitt } from '@/adapter/events'
import { setTokens, clearTokens } from '@/application/core'

import type { AuthCredentialsInput } from '@/adapter/types'

export const useLoginMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.login', input),
    onSuccess: (tokens) => setTokens(tokens),
  })

export const useRegisterMutation = () =>
  useMutation({
    mutationFn: (input: AuthCredentialsInput) => mitt.emit('auth.register', input),
    onSuccess: (tokens) => setTokens(tokens),
  })

export const useLogoutMutation = () =>
  useMutation({
    mutationFn: () => mitt.emit('auth.logout'),
    onSuccess: () => clearTokens(),
  })
