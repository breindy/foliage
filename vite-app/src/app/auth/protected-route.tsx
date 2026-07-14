import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "./auth-context";

function ProtectedRoute() {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <main
        aria-busy="true"
        className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-neutral-100 px-4"
      >
        <p role="status" className="font-semibold text-emerald-950">
          Loading your secure session…
        </p>
      </main>
    );
  }

  if (status === "anonymous") {
    return <Navigate to="/sign-in" replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
