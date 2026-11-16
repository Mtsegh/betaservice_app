import { CalendarClock, Search } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardHeader from "./DashboardHeader";
import ProfileSummaryCard from "./ProfileSummaryCard";
import LocationCard from "./LocationCard";
import AccountActionsCard from "./AccountActionsCard";
import SectionCard from "./SectionCard";
import EmptyState from "@/components/ui/EmptyState";
import { useProfile } from "@/features/profile/hooks/useProfile";
import { useLGAs, useStates, useTowns } from "@/features/locations/hooks/useGeoLocations";
import { formatLocation } from "@/features/profile/utils/profile.utils";

export default function CustomerDashboard() {
    const { user, profile, livingAddress } = useProfile();

    const { data: states } = useStates();
    const { data: lgas } = useLGAs(livingAddress?.state);
    const { data: towns } = useTowns(livingAddress?.lga);

    const locationLabel = formatLocation(livingAddress, {
        states: states ?? [],
        lgas: lgas ?? [],
        towns: towns ?? [],
    });

    return (
        <div className="space-y-12">
            <DashboardHeader
                firstName={user?.first_name ?? ""}
                lastName={user?.last_name ?? ""}
                email={user?.email ?? ""}
                photo={profile?.profile_photo}
                roleLabel="Customer"
                subtitle="Find and contact trusted local professionals."
                actions={
                    <Link to="/providers" className="btn btn-secondary">
                        <Search className="size-4" aria-hidden="true" />
                        Find a provider
                    </Link>
                }
            />

            <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
                {profile && <ProfileSummaryCard profile={profile} />}
                <LocationCard address={livingAddress} locationLabel={locationLabel} />
            </div>

            <SectionCard title="Activity" description="Your enquiries and reviews will appear here.">
                <EmptyState
                    icon={<CalendarClock className="size-5" />}
                    title="No activity yet"
                    description="When you contact providers and leave reviews, they will show up here."
                    action={
                        <div className="flex flex-wrap gap-3">
                            <Link to="/providers" className="btn btn-outline btn-sm">
                                Browse services
                            </Link>
                            <Link to="/nearby" className="btn btn-outline btn-sm">
                                Nearby providers
                            </Link>
                        </div>
                    }
                />
            </SectionCard>

            <AccountActionsCard />
        </div>
    );
}
