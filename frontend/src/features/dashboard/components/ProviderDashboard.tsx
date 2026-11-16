import { Pencil } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import DashboardHeader from "./DashboardHeader";
import ProfileSummaryCard from "./ProfileSummaryCard";
import LocationCard from "./LocationCard";
import AccountActionsCard from "./AccountActionsCard";
import ProviderStatusCard from "./ProviderStatusCard";
import ProviderServicesCard from "./ProviderServicesCard";
import StatTile from "./StatTile";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useToggleAvailability } from "@/features/profile/hooks/useProfileActions";
import { useLGAs, useStates, useTowns } from "@/features/locations/hooks/useGeoLocations";
import { useServiceOptions } from "@/features/profile/hooks/useGeoLocations";
import { describeApiError, formatLocation } from "@/features/profile/utils/profile.utils";

export default function ProviderDashboard() {
    const { user, profile, livingAddress } = useProfile();
    const listing = profile?.provider_profile ?? null;

    const { services } = useServiceOptions();
    const { data: states } = useStates();
    const { data: lgas } = useLGAs(livingAddress?.state);
    const { data: towns } = useTowns(livingAddress?.lga);
    const toggleAvailability = useToggleAvailability();

    const locationLabel = formatLocation(livingAddress, {
        states: states ?? [],
        lgas: lgas ?? [],
        towns: towns ?? [],
    });

    const serviceNames = (listing?.services ?? [])
        .map((id) => services.find((service) => service.id === id)?.service_name)
        .filter((name): name is string => Boolean(name));

    const averageRating = listing?.stats?.average_rating ?? null;
    const totalReviews = listing?.stats?.total_reviews ?? 0;

    const handleToggleAvailability = (isAvailable: boolean) => {
        toggleAvailability.mutate(isAvailable, {
            onSuccess: () => toast.success(isAvailable ? "You are now available for enquiries" : "You are no longer accepting enquiries"),
            onError: (error) => toast.error(describeApiError(error)),
        });
    };

    return (
        <div className="space-y-12">
            <DashboardHeader
                firstName={user?.first_name ?? ""}
                lastName={user?.last_name ?? ""}
                email={user?.email ?? ""}
                photo={profile?.profile_photo}
                roleLabel="Provider"
                subtitle="Manage how customers find and contact you."
                actions={
                    <Link to="/profile" className="btn btn-secondary">
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit listing
                    </Link>
                }
            />

            <div className="grid grid-cols-2 gap-x-8 gap-y-8 sm:grid-cols-4 sm:gap-x-10">
                <StatTile
                    label="Services"
                    value={serviceNames.length}
                    hint={serviceNames.length === 1 ? "1 listed" : `${serviceNames.length} listed`}
                />
                <StatTile
                    label="Rating"
                    value={averageRating !== null ? averageRating.toFixed(1) : "—"}
                    hint={totalReviews === 0 ? "No reviews yet" : "out of 5"}
                />
                <StatTile
                    label="Reviews"
                    value={totalReviews}
                    hint={totalReviews === 1 ? "1 review" : `${totalReviews} reviews`}
                />
                <StatTile
                    label="Enquiries"
                    value={listing?.is_available ? "Open" : "Paused"}
                    hint={listing?.is_available ? "Available now" : "Not accepting"}
                />
            </div>

            <ProviderStatusCard
                listing={listing}
                isPending={toggleAvailability.isPending}
                onToggleAvailability={handleToggleAvailability}
            />

            <ProviderServicesCard services={serviceNames} averageRating={averageRating} totalReviews={totalReviews} />

            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                {profile && <ProfileSummaryCard profile={profile} />}
                <LocationCard address={livingAddress} locationLabel={locationLabel} />
            </div>

            <AccountActionsCard />

            <p className="border-t border-base-300 pt-6 text-sm text-base-content/50">
                Customers see your services, location, verification and rating. Keep them accurate.
            </p>
        </div>
    );
}
