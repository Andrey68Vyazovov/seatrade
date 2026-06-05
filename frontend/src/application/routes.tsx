import { lazy, Suspense } from "react";
import {
  createBrowserRouter,
  Navigate,
  RouterProvider as ReactRouterProvider,
  useRouteError,
} from "react-router";

import { routes } from "@/application/core";
import { Loader } from "@/application/core/root/internal";
import { tokenStorage } from "@/application/core/token-storage";
import { AuthPage } from "@/application/modules/auth";
import { Page404 } from "@/application/screens/page-404";

const MainPage = lazy(() =>
  import("@/application/modules/game/game").then((m) => ({
    default: m.GamePage,
  }))
);
const AdminPage = lazy(() =>
  import("@/application/modules/admin/admin").then((m) => ({
    default: m.AdminPage,
  }))
);

function RequireAuth({ children }: { children: React.ReactNode }) {
  if (tokenStorage.getRole() === "admin")
    return <Navigate to={routes.admin.path} replace />;
  if (!tokenStorage.get()) return <Navigate to={routes.auth.path} replace />;
  return <>{children}</>;
}

function RequireAdmin({ children }: { children: React.ReactNode }) {
  if (tokenStorage.getRole() !== "admin")
    return <Navigate to={routes.auth.path} replace />;
  return <>{children}</>;
}

const router = createBrowserRouter([
  {
    path: routes.main.path,
    element: (
      <RequireAuth>
        <Suspense fallback={<Loader />}>
          <MainPage />
        </Suspense>
      </RequireAuth>
    ),
    errorElement: <BubbleError />,
  },
  {
    path: routes.auth.path,
    element: <AuthPage />,
  },
  {
    path: routes.admin.path,
    element: (
      <RequireAdmin>
        <Suspense fallback={<Loader />}>
          <AdminPage />
        </Suspense>
      </RequireAdmin>
    ),
    errorElement: <BubbleError />,
  },
  {
    path: "*",
    element: <Page404 />,
    errorElement: <BubbleError />,
  },
]);

function BubbleError(): null {
  const error = useRouteError();
  if (!error) return null;
  if (error instanceof Error) throw error;
  throw new Error(typeof error === "string" ? error : JSON.stringify(error));
}

export function AppRouter() {
  return <ReactRouterProvider router={router} />;
}
