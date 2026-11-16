import CustomerDashboard from "../components/CustomerDashboard";
import ProviderDashboard from "../components/ProviderDashboard";
import LoadingState from "@/components/ui/LoadingState";
import ErrorState from "@/components/ui/ErrorState";
import { useProfile } from "@/features/profile/hooks/useProfile";

export default function DashboardPage() {
    const { isPending, isError, refetch, profile } = useProfile();

    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-12 sm:px-8 lg:px-12 lg:py-16">
            {isPending ? (
                <LoadingState />
            ) : isError ? (
                <ErrorState onRetry={() => refetch()} />
            ) : profile?.account_type === "provider" ? (
                <ProviderDashboard />
            ) : (
                <CustomerDashboard />
            )}
        </div>
    );
}
