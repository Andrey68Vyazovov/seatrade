import { useQuery } from '@tanstack/react-query'

import { mitt } from '@/adapter/events'

export const userQueryKey = ['user']

export const useUserQuery = () =>
  useQuery({
    queryKey: userQueryKey,
    queryFn: () => mitt.emit('user.read'),
  })
