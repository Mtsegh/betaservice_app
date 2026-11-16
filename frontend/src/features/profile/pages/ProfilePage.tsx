import { useState, type ReactNode } from "react";
import { CircleAlert, Pencil } from "lucide-react";
import toast from "react-hot-toast";
import ProfileHeader from "../components/ProfileHeader";
import ProfileForm from "../components/ProfileForm";
import LocationStep from "../components/LocationStep";
import { useProfile } from "../hooks/useProfile";
import { useSaveLivingAddress, useSaveProfile, useToggleAvailability } from "../hooks/useProfileActions";
import { useLGAs, useStates, useTowns } from "@/features/locations/hooks/useGeoLocations";
import { useServiceOptions } from "../hooks/useGeoLocations";
import { describeApiError, formatLocation } from "../utils/profile.utils";
import type { BasicProfileForm, ShippingAddressForm } from "../types/profile.types";
import VerificationStatusCard from "@/features/verification/components/VerificationStatusCard";
import VerificationBenefits from "@/features/verification/components/VerificationBenefits";

function SectionCard({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
    return (
        <section className="border-t border-base-300 pt-8">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
                {action}
            </div>
            {children}
        </section>
    );
}

function EditButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
            <Pencil className="size-3.5" aria-hidden="true" />
            Edit
        </button>
    );
}

export default function ProfilePage() {
    const { user, profile, livingAddress } = useProfile();
    const [editingProfile, setEditingProfile] = useState(false);
    const [editingAddress, setEditingAddress] = useState(false);

    const saveProfile = useSaveProfile();
    const saveAddress = useSaveLivingAddress();
    const toggleAvailability = useToggleAvailability();

    const { data: states } = useStates();
    const { data: lgas } = useLGAs(livingAddress?.state);
    const { data: towns } = useTowns(livingAddress?.lga);
    const { services } = useServiceOptions();

    const isProvider = profile?.account_type === "provider";
    const listing = profile?.provider_profile ?? null;

    const locationLabel = formatLocation(livingAddress, {
        states: states ?? [],
        lgas: lgas ?? [],
        towns: towns ?? [],
    });

    const providerServiceNames = listing
        ? listing.services
              .map((id) => services.find((service) => service.id === id)?.service_name)
              .filter((name): name is string => Boolean(name))
        : [];

    const handleProfileSubmit = (data: BasicProfileForm) => {
        if (!profile) return;
        saveProfile.mutate(
            { id: profile.id, data },
            {
                onSuccess: () => {
                    setEditingProfile(false);
                    toast.success("Profile updated");
                },
                onError: (error) => toast.error(describeApiError(error)),
            },
        );
    };

    const handleAddressSubmit = (data: ShippingAddressForm) => {
        saveAddress.mutate(
            { id: livingAddress?.id, data },
            {
                onSuccess: () => {
                    setEditingAddress(false);
                    toast.success("Address updated");
                },
                onError: (error) => toast.error(describeApiError(error)),
            },
        );
    };

    return (
        <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 lg:py-16">
            <ProfileHeader
                firstName={user?.first_name ?? ""}
                lastName={user?.last_name ?? ""}
                email={user?.email ?? ""}
                profile={profile}
                locationLabel={locationLabel}
            />

            <div className="mt-10 space-y-10">
                {editingProfile && profile ? (
                    <SectionCard title="Edit profile">
                        <ProfileForm
                            accountType={profile.account_type}
                            profile={profile}
                            isSaving={saveProfile.isPending}
                            onSubmit={handleProfileSubmit}
                            onCancel={() => setEditingProfile(false)}
                        />
                    </SectionCard>
                ) : (
                    <SectionCard
                        title="About you"
                        action={profile ? <EditButton onClick={() => setEditingProfile(true)} /> : undefined}
                    >
                        <dl className="space-y-5 text-sm">
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                    Bio
                                </dt>
                                <dd className="mt-1.5 max-w-xl leading-6 text-base-content/75">
                                    {profile?.bio || "No bio yet."}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                    Date of birth
                                </dt>
                                <dd className="mt-1.5 leading-6 text-base-content/75">
                                    {profile?.birth_date || "Not provided"}
                                </dd>
                            </div>
                        </dl>
                    </SectionCard>
                )}

                {editingAddress ? (
                    <SectionCard title="Edit living address">
                        <LocationStep
                            defaultValues={livingAddress}
                            isSaving={saveAddress.isPending}
                            onSubmit={handleAddressSubmit}
                            submitLabel="Save address"
                        />
                    </SectionCard>
                ) : (
                    <SectionCard
                        title="Your living address"
                        action={livingAddress ? <EditButton onClick={() => setEditingAddress(true)} /> : undefined}
                    >
                        {livingAddress ? (
                            <address className="text-sm not-italic leading-6 text-base-content/75">
                                <p>{livingAddress.street_address}</p>
                                {livingAddress.apartment_address && <p>{livingAddress.apartment_address}</p>}
                                {locationLabel && <p className="text-base-content/55">{locationLabel}</p>}
                            </address>
                        ) : (
                            <p className="text-sm text-base-content/55">No living address on file.</p>
                        )}
                    </SectionCard>
                )}

                {isProvider && (
                    <SectionCard title="Provider listing">
                        <div className="space-y-6">
                            <VerificationBenefits variant="callout" />
                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                                <VerificationStatusCard />
                                <span className="text-base-content/55">
                                    {listing?.stats?.total_reviews ?? 0}{" "}
                                    {listing?.stats?.total_reviews === 1 ? "review" : "reviews"}
                                </span>
                            </div>

                            <div>
                                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                                    Services offered
                                </p>
                                {providerServiceNames.length > 0 ? (
                                    <ul className="mt-2 grid gap-x-10 sm:grid-cols-2">
                                        {providerServiceNames.map((name) => (
                                            <li
                                                key={name}
                                                className="flex items-center gap-3 border-b border-base-300 py-2.5 text-sm"
                                            >
                                                <span className="h-px w-4 shrink-0 bg-base-300" aria-hidden="true" />
                                                {name}
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="mt-2 text-sm text-base-content/55">No services selected.</p>
                                )}
                            </div>

                            <label className="flex cursor-pointer items-center justify-between gap-4 border-t border-base-300 pt-5">
                                <span className="flex flex-col">
                                    <span className="text-sm font-medium">Available for work</span>
                                    <span className="mt-0.5 text-xs leading-5 text-base-content/55">
                                        Currently {listing?.is_available ? "accepting" : "not accepting"} requests
                                    </span>
                                </span>
                                <input
                                    type="checkbox"
                                    className="toggle toggle-primary"
                                    checked={listing?.is_available ?? false}
                                    disabled={toggleAvailability.isPending || !listing}
                                    onChange={(event) =>
                                        toggleAvailability.mutate(event.target.checked, {
                                            onError: (error) => toast.error(describeApiError(error)),
                                        })
                                    }
                                />
                            </label>

                            {!listing && (
                                <p className="flex items-center gap-2 border-l-2 border-warning py-1 pl-4 text-sm text-base-content/75">
                                    <CircleAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
                                    Your provider listing is missing.
                                </p>
                            )}
                        </div>
                    </SectionCard>
                )}
            </div>
        </div>
    );
}
