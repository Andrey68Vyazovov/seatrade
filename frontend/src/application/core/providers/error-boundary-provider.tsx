import type { PropsWithChildren } from 'react'

import { ErrorBoundary } from 'react-error-boundary'

import { ErrorHandler, logError } from '@/library/ui'

export function ErrorBoundaryProvider({ children }: PropsWithChildren) {
  return (
    <ErrorBoundary FallbackComponent={ErrorHandler} onError={logError}>
      {children}
    </ErrorBoundary>
  )
}
