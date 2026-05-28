import type { PropsWithChildren } from 'react'

import { QueryClientProvider as TanStackQueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'

import { queryClient } from '@/application/core/config'
import { env } from '@/application/core'

export function QueryClientProvider({ children }: PropsWithChildren) {
  return (
    <TanStackQueryClientProvider client={queryClient}>
      {children}
      {env.__NODE_ENV__ === 'development' && <ReactQueryDevtools initialIsOpen={false} buttonPosition='bottom-right' />}
    </TanStackQueryClientProvider>
  )
}
