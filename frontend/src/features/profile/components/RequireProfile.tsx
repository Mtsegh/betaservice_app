import { LoaderCircle } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import ErrorState from "@/components/ui/ErrorState";
import { isAuthError } from "@/lib/api_error";
import { useProfile } from "../hooks/useProfile";
import { fromPath } from "@/features/auth/utils/redirect";

function ProfileLoading() {
    return (
        <div className="flex min-h-[50vh] items-center justify-center gap-3 text-base-content/70" role="status">
            <LoaderCircle className="size-5 animate-spin" />
            <span>Loading your profile...</span>
        </div>
    );
}

function ProfileError({ onRetry }: { onRetry: () => void }) {
    return (
        <div className="mx-auto flex min-h-[50vh] w-full max-w-xl items-center px-5">
            <ErrorState
                title="We could not load your profile"
                description="Your connection dropped while we loaded your account. You are still signed in, so try again."
                onRetry={onRetry}
            />
        </div>
    );
}

/** Sends authenticated users with an incomplete profile to /setup. */
export function RequireProfile() {
    const location = useLocation();
    const { isPending, isError, error, refetch, complete } = useProfile();

    if (isPending) return <ProfileLoading />;
    if (isError && !isAuthError(error)) return <ProfileError onRetry={() => refetch()} />;
    if (isError) return <Navigate to="/login" replace state={{ from: location }} />;
    if (!complete) return <Navigate to="/setup" replace state={{ from: location }} />;

    return <Outlet />;
}

/** Keeps completed users out of the setup wizard. */
export function RedirectCompletedProfile() {
    const location = useLocation();
    const { isPending, isError, error, refetch, complete } = useProfile();

    if (isPending) return <ProfileLoading />;
    if (isError && !isAuthError(error)) return <ProfileError onRetry={() => refetch()} />;
    if (isError) return <Navigate to="/login" replace />;
    if (complete) return <Navigate to={fromPath(location.state) ?? "/dashboard"} replace />;

    return <Outlet />;
}
