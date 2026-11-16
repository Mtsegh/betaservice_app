import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import SectionCard from "./SectionCard";
import EmptyState from "@/components/ui/EmptyState";
import type { LivingAddress } from "@/features/profile/types/profile.types";

type LocationCardProps = {
    address: LivingAddress | null;
    locationLabel: string;
};

export default function LocationCard({ address, locationLabel }: LocationCardProps) {
    return (
        <SectionCard
            title="Your living address"
            description="Providers use this location to match you with nearby services."
            action={
                <Link to="/profile" className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4">
                    Edit address
                </Link>
            }
        >
            {address ? (
                <div className="flex items-start gap-4">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-base-content/35" aria-hidden="true" />
                    <address className="text-sm not-italic leading-7">
                        <p className="font-medium">{address.street_address}</p>
                        {address.apartment_address && <p>{address.apartment_address}</p>}
                        {locationLabel && <p className="text-base-content/60">{locationLabel}</p>}
                    </address>
                </div>
            ) : (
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
            )}
        </SectionCard>
    );
}
