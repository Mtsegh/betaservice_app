import { LoaderCircle } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import ErrorState from "@/components/ui/ErrorState";
import { isAuthError } from "@/lib/api_error";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { fromPath, resolveLanding } from "../utils/redirect";

function AuthLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center gap-3 text-base-content/70" role="status">
      <LoaderCircle className="size-5 animate-spin" />
      <span>Loading your session...</span>
    </div>
  );
}

function SessionError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="mx-auto flex min-h-[50vh] w-full max-w-xl items-center px-5">
      <ErrorState
        title="We could not load your session"
        description="Your connection dropped while we checked your account. You are still signed in, so try again."
        onRetry={onRetry}
      />
    </div>
  );
}


/** Blocks unauthenticated users and remembers where they were heading. */
export function RequireAuth() {
  const location = useLocation();
  const { isPending, isError, error, refetch } = useProfile();

  if (isPending) {
    return <AuthLoading />;
  }

  if (isError) {
    // A network blip is not a signed-out user; only a rejected session redirects.
    if (!isAuthError(error)) return <SessionError onRetry={() => refetch()} />;
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  
  return <Outlet />;
}

/** Keeps authenticated users out of the login/signup pages, sending them to their landing page. */
export function RedirectAuthenticatedUser() {
  const location = useLocation();
  const { isPending, isError, error, refetch, complete } = useProfile();

  if (isPending) return <AuthLoading />;
  if (isError && !isAuthError(error)) return <SessionError onRetry={() => refetch()} />;
  if (isError) return <Outlet />;

  const target = resolveLanding({ authenticated: true, complete }, fromPath(location.state));
  return <Navigate to={target} replace />;
}
