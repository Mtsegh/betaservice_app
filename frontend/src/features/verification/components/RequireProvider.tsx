import { LoaderCircle } from "lucide-react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useProfile } from "@/features/profile/hooks/useProfile";

function ProfileLoading() {
    return (
        <div className="flex min-h-[50vh] items-center justify-center gap-3 text-base-content/70" role="status">
            <LoaderCircle className="size-5 animate-spin" />
            <span>Loading your profile...</span>
        </div>
    );
}

/** Redirects customers away from provider-only routes. */
export default function RequireProvider() {
    const location = useLocation();
    const { isPending, profile } = useProfile();

    if (isPending) return <ProfileLoading />;
    if (!profile) return <Navigate to="/dashboard" replace state={{ from: location }} />;
    if (profile.account_type !== "provider") {
        return <Navigate to="/dashboard" replace state={{ from: location }} />;
    }

    return <Outlet />;
}
