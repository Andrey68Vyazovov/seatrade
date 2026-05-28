import type { ReactNode } from 'react'
import {
  createBrowserRouter,
  Navigate,
  RouterProvider as ReactRouterProvider,
  useLocation,
  useRouteError,
} from 'react-router'

import { routes } from '@/application/core'
import { getAccessToken } from '@/application/core'

import { AppLayout } from '@/application/core/root'

import { Page404, MainPage } from '@/application/screens'

import { AuthPage } from '@/application/modules/auth'

const router = createBrowserRouter([
  {
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    errorElement: <BubbleError />,
    children: [
      {
        path: routes.main.path,
        element: <MainPage />,
      },
    ],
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

function AuthGuard({ children }: { children: ReactNode }) {
  const location = useLocation()
  const accessToken = getAccessToken()

  if (!accessToken) {
    return <Navigate to={routes.auth.root} replace state={{ from: location }} />
  }

  return children
}

export function AppRouter() {
  return <ReactRouterProvider router={router} />
}
