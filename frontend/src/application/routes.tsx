import { createBrowserRouter, RouterProvider as ReactRouterProvider, useRouteError, Navigate } from 'react-router'

import { routes } from '@/application/core'
import { MainPage, Page404 } from '@/application/screens'
import { AuthPage } from '@/application/modules/auth'
import { getAccessToken } from '@/application/core/config/tokens'

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (!getAccessToken()) return <Navigate to={routes.auth.path} replace />
  return <>{children}</>
}

const router = createBrowserRouter([
  {
    path: routes.main.path,
    element: <RequireAuth><MainPage /></RequireAuth>,
    errorElement: <BubbleError />,
  },
  {
    path: routes.auth.path,
    element: <AuthPage />,
  },
  {
    path: '*',
    element: <Page404 />,
    errorElement: <BubbleError />,
  },
])

function BubbleError(): null {
  const error = useRouteError()
  if (!error) return null
  if (error instanceof Error) throw error
  throw new Error(typeof error === 'string' ? error : JSON.stringify(error))
}

export function AppRouter() {
  return <ReactRouterProvider router={router} />
}
