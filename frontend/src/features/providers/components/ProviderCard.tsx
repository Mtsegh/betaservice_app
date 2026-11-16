import { ArrowUpRight, BadgeCheck, MapPin, ShieldAlert } from "lucide-react";
import { Link } from "react-router-dom";
import type { PublicProvider } from "../types/provider.types";
import StatusBadge from "@/components/ui/StatusBadge";
import RatingDisplay from "@/components/ui/RatingDisplay";
import { VERIFICATION_ENABLED } from "@/lib/verification";

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const initials = parts.map((part) => (part[0] ?? "").toUpperCase()).join("").slice(0, 2);
    return initials || "P";
}

function locationLabel(provider: PublicProvider): string | null {
    const { state, lga, town } = provider.location ?? {};
    const parts = [town?.name, lga?.name, state?.name].filter(Boolean);
    return parts.length > 0 ? parts.join(", ") : null;
}

/**
 * A search result reads top to bottom in decision order: who, what, where,
 * then the trust signals and the way in. One row, one link, no card chrome.
 */
export default function ProviderCard({ provider }: { provider: PublicProvider }) {
    const serviceNames = provider.services.slice(0, 3).map((service) => service.service_name);
    const extraServices = provider.services.length - serviceNames.length;
    const servicesLabel =
        serviceNames.join(" · ") + (extraServices > 0 ? ` · +${extraServices} more` : "");
    const location = locationLabel(provider);

    return (
        <article className="group">
            <Link
                to={`/providers/${provider.id}`}
                className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 gap-y-4 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary sm:grid-cols-[4.5rem_minmax(0,1fr)_auto] sm:gap-x-6 sm:py-7"
            >
                <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-neutral sm:size-18 sm:rounded-2xl">
                    {provider.profile_photo ? (
                        <img
                            src={provider.profile_photo}
                            alt={provider.name}
                            loading="lazy"
                            decoding="async"
                            className="size-full object-cover"
                        />
                    ) : (
                        <span
                            className="flex size-full items-center justify-center text-lg font-semibold text-neutral-content"
                            aria-hidden="true"
                        >
                            {getInitials(provider.name)}
                        </span>
                    )}
                </div>

                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <h3 className="text-lg font-semibold tracking-tight text-base-content">
                            {provider.name}
                        </h3>

                        {VERIFICATION_ENABLED && (
                            <>
                                {provider.verified ? (
                                    <StatusBadge tone="success" icon={<BadgeCheck className="size-3.5" aria-hidden="true" />}>
                                        Verified
                                    </StatusBadge>
                                ) : (
                                    <StatusBadge tone="neutral" icon={<ShieldAlert className="size-3.5" aria-hidden="true" />}>
                                        Unverified
                                    </StatusBadge>
                                )}
                            </>
                        )}

                        {provider.is_sponsored ? (
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                Sponsored
                            </span>
                        ) : null}
                    </div>

                    {servicesLabel ? (
                        <p className="mt-2 truncate text-sm text-base-content/70">{servicesLabel}</p>
                    ) : null}

                    <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-base-content/60">
                        {location ? (
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin className="size-3.5 shrink-0 text-base-content/35" aria-hidden="true" />
                                {location}
                            </span>
                        ) : null}
                        <span className="inline-flex items-center gap-1.5">
                            <span
                                className={`size-1.5 shrink-0 rounded-full ${
                                    provider.is_available ? "bg-primary" : "bg-base-content/25"
                                }`}
                                aria-hidden="true"
                            />
                            {provider.is_available ? "Available for enquiries" : "Not accepting enquiries"}
                        </span>
                    </p>
                </div>

                <div className="col-span-2 flex items-center justify-between gap-6 sm:col-span-1 sm:flex-col sm:items-end sm:justify-start sm:gap-3 sm:pt-1">
                    <RatingDisplay
                        compact
                        average={provider.stats.average_rating}
                        count={provider.stats.total_reviews}
                    />

                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold text-base-content group-hover:text-secondary">
                        View profile
                        <ArrowUpRight className="size-4" aria-hidden="true" />
                    </span>
                </div>
            </Link>
        </article>
    );
}
