import { Clock } from "lucide-react";
import SectionCard from "./SectionCard";
import VerificationStatusCard from "@/features/verification/components/VerificationStatusCard";
import VerificationBenefits from "@/features/verification/components/VerificationBenefits";
import type { ProviderProfile } from "@/features/profile/types/profile.types";

function formatLastSeen(iso: string | null): string {
    if (!iso) return "No activity recorded yet";
    return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

type ProviderStatusCardProps = {
    listing: ProviderProfile | null;
    isPending: boolean;
    onToggleAvailability: (isAvailable: boolean) => void;
};

export default function ProviderStatusCard({ listing, isPending, onToggleAvailability }: ProviderStatusCardProps) {
    const isVerified = listing?.verified ?? false;

    return (
        <SectionCard title="Status" description="Your verification, availability and recent activity.">
            {!isVerified && <VerificationBenefits variant="callout" />}
            <div className="divide-y divide-base-300 border-y border-base-300">
                <div className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <p className="text-sm text-base-content/60">Identity verification</p>
                    <VerificationStatusCard />
                </div>

                <div className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="font-medium">
                            {listing?.is_available ? "Available for enquiries" : "Not accepting enquiries"}
                        </p>
                        <p className="mt-1 max-w-md text-sm leading-6 text-base-content/60">
                            Your explicit setting. Turn it on when you are ready to receive requests.
                        </p>
                    </div>
                    <input
                        type="checkbox"
                        className="toggle toggle-primary"
                        role="switch"
                        aria-label="Available for enquiries"
                        checked={listing?.is_available ?? false}
                        disabled={isPending || !listing}
                        onChange={(event) => onToggleAvailability(event.target.checked)}
                    />
                </div>

                <p className="flex items-center gap-2 py-4 text-sm text-base-content/60">
                    <Clock className="size-4 shrink-0 text-base-content/35" aria-hidden="true" />
                    Last active: {formatLastSeen(listing?.last_seen ?? null)}
                </p>
            </div>
        </SectionCard>
    );
}
