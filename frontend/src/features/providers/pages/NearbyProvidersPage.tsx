import { MapPin } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { useNearbyProviders } from "../hooks/useNearbyProviders";
import ProviderList from "../components/ProviderList";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import LoadingState from "@/components/ui/LoadingState";
import SectionHeader from "@/components/ui/SectionHeader";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useStates, useLGAs, useTowns } from "@/features/locations/hooks/useGeoLocations";
import { formatLocation, getLivingAddress } from "@/features/profile/utils/profile.utils";

export default function NearbyProvidersPage() {
    const [searchParams, setSearchParams] = useSearchParams();
    const pageParam = Number(searchParams.get("page") ?? 1);
    const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

    const {
        isPending: profilePending,
        isError: profileError,
        refetch: refetchProfile,
        addresses,
    } = useProfile();
    const livingAddress = getLivingAddress(addresses);

    const { data: states } = useStates();
    const { data: lgas } = useLGAs(livingAddress?.state ?? null);
    const { data: towns } = useTowns(livingAddress?.lga ?? null);
    const locationLabel = livingAddress
        ? formatLocation(livingAddress, {
              states: states ?? [],
              lgas: lgas ?? [],
              towns: towns ?? [],
          })
        : null;

    const hasAddress = Boolean(livingAddress);
    const { data, isPending, isError, refetch } = useNearbyProviders({
        page: hasAddress ? page : undefined,
    });

    const handlePageChange = (nextPage: number) => {
        const next = new URLSearchParams();
        next.set("page", String(nextPage));
        setSearchParams(next, { replace: true });
    };

    if (profilePending) {
        return <LoadingState label="Loading your address..." />;
    }

    if (profileError) {
        return (
            <div className="bg-base-100">
                <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <ErrorState
                        title="We could not load your address"
                        description="Your connection dropped while we loaded your account. Please refresh and try again."
                        onRetry={() => refetchProfile()}
                    />
                </div>
            </div>
        );
    }

    if (!livingAddress) {
        return (
            <div className="bg-base-100">
                <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <SectionHeader
                        as="h1"
                        eyebrow="Top providers near you"
                        title="Add your address"
                        description="Save your living address so we can show providers closest to you."
                    />
                    <EmptyState
                        icon={<MapPin className="size-5" />}
                        title="No address on file"
                        description="Add your living address so we can match you with nearby services."
                        action={
                            <Link to="/profile" className="btn btn-outline btn-sm">
                                Add address
                            </Link>
                        }
                    />
                </div>
            </div>
        );
    }

    if (isPending) {
        return (
            <div className="bg-base-100">
                <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <SectionHeader
                        as="h1"
                        eyebrow="Top providers near you"
                        title={`Providers in ${locationLabel}`}
                        description="Finding providers close to you..."
                    />
                    <div role="status" aria-live="polite">
                        <span className="sr-only">Finding providers near you...</span>
                        <div className="h-8 w-28 animate-pulse rounded-full bg-base-200" />
                        <div className="mt-8 divide-y divide-base-300 border-y border-base-300">
                            {[0, 1, 2, 3].map((key) => (
                                <div key={key} className="flex items-start gap-4 py-6 sm:gap-6 sm:py-7">
                                    <div className="size-12 shrink-0 animate-pulse rounded-xl bg-base-200 sm:size-18 sm:rounded-2xl" />
                                    <div className="flex-1 space-y-3 pt-1">
                                        <div className="h-4 w-44 animate-pulse rounded-full bg-base-200" />
                                        <div className="h-3 w-60 animate-pulse rounded-full bg-base-200" />
                                        <div className="h-3 w-36 animate-pulse rounded-full bg-base-200" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="bg-base-100">
                <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <ErrorState
                        title="We could not load nearby providers"
                        description="Something went wrong while finding providers close to you. Please try again."
                        onRetry={() => refetch()}
                    />
                </div>
            </div>
        );
    }

    if (data) {
        return (
            <div className="bg-base-100">
                <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                    <SectionHeader
                        as="h1"
                        eyebrow="Top providers near you"
                        title={`Providers in ${locationLabel}`}
                        description={data.results.length === 0 ? "No providers in your area yet." : "Providers closest to your saved address appear first."}
                    />

                    {data.results.length > 0 ? (
                        <>
                            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-base-300 pb-6">
                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                                        Results
                                    </p>
                                    <p className="mt-2 flex items-baseline gap-2">
                                        <span className="text-4xl font-extrabold tabular-nums tracking-tight">
                                            {data.count}
                                        </span>
                                        <span className="text-sm text-base-content/60">
                                            {data.count === 1 ? "provider" : "providers"}
                                        </span>
                                    </p>
                                </div>
                                <p className="text-sm text-base-content/50">Page {page}</p>
                            </div>

                            <ProviderList providers={data.results} />

                            <nav
                                className="mt-8 flex items-center justify-between gap-4"
                                aria-label="Nearby providers pages"
                            >
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    disabled={page <= 1}
                                    onClick={() => handlePageChange(page - 1)}
                                >
                                    Previous
                                </button>
                                <span className="text-sm text-base-content/50">Page {page}</span>
                                <button
                                    type="button"
                                    className="btn btn-outline btn-sm"
                                    disabled={!data.next}
                                    onClick={() => handlePageChange(page + 1)}
                                >
                                    Next
                                </button>
                            </nav>
                        </>
                    ) : (
                        <EmptyState
                            icon={<MapPin className="size-5" />}
                            title="No providers nearby"
                            description={`No providers in ${locationLabel} yet. Widen your search by service and location, or check back soon.`}
                            action={
                                <Link to="/providers" className="btn btn-outline btn-sm">
                                    Search all providers
                                </Link>
                            }
                        />
                    )}
                </div>
            </div>
        );
    }

    return null;
}
