import { ErrorBoundaryProvider } from './error-boundary-provider'
import { QueryClientProvider } from './query-client-provider'
import { RouterProvider } from './router-provider'
import { ToastProvider } from './toast-provider'

function Providers() {
  return (
    <ErrorBoundaryProvider>
      <QueryClientProvider>
        <RouterProvider />
        <ToastProvider />
      </QueryClientProvider>
    </ErrorBoundaryProvider>
  )
}

export { Providers }
