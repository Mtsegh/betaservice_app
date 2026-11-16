import { ArrowLeft, BadgeCheck, Check, Clock, MapPin, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useProvider } from "../hooks/useProvider";
import { useProfile } from "@/features/profile/hooks/useProfile";
import ReviewForm from "@/features/reviews/components/ReviewForm";
import ReviewList from "@/features/reviews/components/ReviewList";
import ErrorState from "@/components/ui/ErrorState";
import EmptyState from "@/components/ui/EmptyState";
import RatingDisplay from "@/components/ui/RatingDisplay";
import StatusBadge from "@/components/ui/StatusBadge";
import ContactCard from "../components/ContactCard";
import { VERIFICATION_ENABLED } from "@/lib/verification";

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const initials = parts.map((part) => (part[0] ?? "").toUpperCase()).join("").slice(0, 2);
    return initials || "P";
}

/** A missing provider is not a failure, so it gets the not-found state instead. */
function isNotFound(error: unknown): boolean {
    if (typeof error !== "object" || error === null) return false;
    return (error as { status?: number }).status === 404;
}

function ProviderNotFound() {
    return (
        <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
            <EmptyState
                icon={<MapPin className="size-5" />}
                title="Provider not found"
                description="This provider may have ended their listing. Try finding another provider."
            />
            <div className="mt-6 flex justify-center">
                <Link to="/providers" className="btn btn-secondary btn-sm">
                    Back to search
                </Link>
            </div>
        </div>
    );
}

function SectionLabel({ children }: { children: ReactNode }) {
    return (
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">{children}</h2>
    );
}

export default function ProviderDetailPage() {
    const { id } = useParams();
    const location = useLocation();
    const parsedId = Number(id);
    const providerId = Number.isFinite(parsedId) && parsedId > 0 ? parsedId : undefined;
    const { data: provider, isPending, isError, error, refetch } = useProvider(providerId);
    const { user, profile } = useProfile();

    if (!providerId || isNotFound(error)) {
        return <ProviderNotFound />;
    }

    if (isPending) {
        return (
            <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                <div role="status" aria-live="polite">
                    <span className="sr-only">Loading provider...</span>
                    <div className="mt-8 grid gap-8 border-b border-base-300 pb-10 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-10">
                        <div className="size-24 animate-pulse rounded-3xl bg-base-200 sm:size-28" />
                        <div className="space-y-4 pt-1">
                            <div className="h-3 w-32 animate-pulse rounded-full bg-base-200" />
                            <div className="h-9 w-72 max-w-full animate-pulse rounded-full bg-base-200" />
                            <div className="h-6 w-56 animate-pulse rounded-full bg-base-200" />
                            <div className="h-3 w-full max-w-xl animate-pulse rounded-full bg-base-200" />
                        </div>
                    </div>
                    <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_21rem]">
                        <div className="space-y-4">
                            <div className="h-3 w-24 animate-pulse rounded-full bg-base-200" />
                            <div className="h-11 w-full animate-pulse rounded-xl bg-base-200" />
                            <div className="h-11 w-full animate-pulse rounded-xl bg-base-200" />
                        </div>
                        <div className="h-56 animate-pulse rounded-2xl bg-base-200" />
                    </div>
                </div>
            </div>
        );
    }

    if (isError) {
        return (
            <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">
                <ErrorState
                    title="We could not load this provider"
                    description="Something went wrong while loading the provider. Please try again."
                    onRetry={() => refetch()}
                />
            </div>
        );
    }

    if (!provider) {
        return <ProviderNotFound />;
    }

    const locationLabel = provider.location?.town
        ? [provider.location.town.name, provider.location.lga?.name, provider.location.state?.name]
              .filter(Boolean)
              .join(", ")
        : null;

    const isSignedIn = Boolean(user);
    const isOwnListing = Boolean(profile?.provider_profile && profile.provider_profile.id === provider.id);
    const myReview = provider.reviews.find((review) => review.is_mine) ?? null;

    return (
        <div className="bg-base-100">
            <div className="mx-auto w-full max-w-7xl px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
                <Link
                    to="/providers"
                    className="inline-flex items-center gap-1.5 rounded-sm text-sm font-semibold text-base-content/60 hover:text-base-content focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                >
                    <ArrowLeft className="size-4" aria-hidden="true" />
                    Back to search
                </Link>

                <header className="mt-8 grid gap-8 border-b border-base-300 pb-10 sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-10">
                    <div className="size-24 shrink-0 overflow-hidden rounded-3xl bg-neutral sm:size-28">
                        {provider.profile_photo ? (
                            <img
                                src={provider.profile_photo}
                                alt={provider.name}
                                className="size-full object-cover"
                            />
                        ) : (
                            <span
                                className="flex size-full items-center justify-center text-2xl font-semibold text-neutral-content"
                                aria-hidden="true"
                            >
                                {getInitials(provider.name)}
                            </span>
                        )}
                    </div>

                    <div className="min-w-0">
                        <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                            <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                            Service provider
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                            <h1 className="text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-[2.75rem]">
                                {provider.name}
                            </h1>
                            {provider.is_sponsored ? (
                                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                    Sponsored
                                </span>
                            ) : null}
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            {VERIFICATION_ENABLED && (
                                <>
                                    {provider.verified ? (
                                        <StatusBadge
                                            tone="success"
                                            icon={<BadgeCheck className="size-3.5" aria-hidden="true" />}
                                        >
                                            Verified
                                        </StatusBadge>
                                    ) : (
                                        <StatusBadge
                                            tone="neutral"
                                            icon={<ShieldAlert className="size-3.5" aria-hidden="true" />}
                                        >
                                            Unverified
                                        </StatusBadge>
                                    )}
                                </>
                            )}

                            {provider.is_available ? (
                                <StatusBadge tone="success" icon={<Check className="size-3.5" aria-hidden="true" />}>
                                    Available for enquiries
                                </StatusBadge>
                            ) : (
                                <StatusBadge tone="warning" icon={<Clock className="size-3.5" aria-hidden="true" />}>
                                    Not accepting enquiries
                                </StatusBadge>
                            )}
                        </div>

                        {locationLabel ? (
                            <p className="mt-4 flex items-center gap-2 text-sm text-base-content/60">
                                <MapPin className="size-4 shrink-0 text-base-content/35" aria-hidden="true" />
                                {locationLabel}
                            </p>
                        ) : null}

                        {provider.bio ? (
                            <p className="mt-4 max-w-2xl text-base leading-7 text-base-content/70">{provider.bio}</p>
                        ) : null}

                        <div className="mt-5">
                            <RatingDisplay
                                average={provider.stats.average_rating}
                                count={provider.stats.total_reviews}
                            />
                        </div>
                    </div>
                </header>

                <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start lg:gap-16">
                    <div className="space-y-12">                        <section>
                            <SectionLabel>Services</SectionLabel>
                            {provider.services.length > 0 ? (
                                <ul className="mt-5 grid gap-x-10 sm:grid-cols-2">
                                    {provider.services.map((service) => (
                                        <li
                                            key={service.id}
                                            className="flex items-center gap-3 border-b border-base-300 py-3 text-sm"
                                        >
                                            <span className="h-px w-4 shrink-0 bg-base-300" aria-hidden="true" />
                                            {service.service_name}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="mt-4 text-sm text-base-content/60">
                                    This provider has not listed any services yet.
                                </p>
                            )}
                        </section>

                        <section>
                            <div className="flex items-baseline justify-between gap-4">
                                <SectionLabel>Reviews</SectionLabel>
                                {provider.stats.total_reviews > 0 ? (
                                    <p className="text-xs text-base-content/50">
                                        {provider.stats.total_reviews}{" "}
                                        {provider.stats.total_reviews === 1 ? "review" : "reviews"}
                                    </p>
                                ) : null}
                            </div>

                            <div className="mt-5">
                                <ReviewList reviews={provider.reviews} />
                            </div>

                            {isOwnListing ? (
                                <p className="mt-8 border-t border-base-300 pt-6 text-sm text-base-content/60">
                                    You can&apos;t review your own provider listing.
                                </p>
                            ) : isSignedIn ? (
                                <ReviewForm
                                    key={myReview?.id ?? "new-review"}
                                    providerId={provider.id}
                                    initialReview={
                                        myReview ? { rating: myReview.rating, comment: myReview.comment } : null
                                    }
                                />
                            ) : (
                                <div className="mt-8 border-t border-base-300 pt-6">
                                    <p className="text-sm text-base-content/70">
                                        Sign in to share your experience with this provider.
                                    </p>
                                    <Link
                                        to="/login"
                                        state={{ from: { pathname: location.pathname, search: location.search } }}
                                        className="btn btn-secondary btn-sm mt-3"
                                    >
                                        Sign in to leave a review
                                    </Link>
                                </div>
                            )}
                        </section>
                    </div>

                    <aside className="order-first lg:order-none lg:sticky lg:top-28">
                        <ContactCard provider={provider} />
                    </aside>
                </div>
            </div>
        </div>
    );
}
