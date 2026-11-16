import { BadgeCheck, Clock, MapPin } from "lucide-react";
import ProfileAvatar from "./ProfileAvatar";
import type { Profile } from "../types/profile.types";
import { VERIFICATION_ENABLED } from "@/lib/verification";

type ProfileHeaderProps = {
    firstName: string;
    lastName: string;
    email: string;
    profile: Profile | null;
    locationLabel?: string;
};

export default function ProfileHeader({ firstName, lastName, email, profile, locationLabel }: ProfileHeaderProps) {
    const fullName = [firstName, lastName].filter(Boolean).join(" ") || email;
    const isProvider = profile?.account_type === "provider";
    const isVerified = profile?.provider_profile?.verified;

    return (
        <header className="border-b border-base-300 pb-10">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                {isProvider ? "Provider account" : "Customer account"}
            </p>

            <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
                <ProfileAvatar photo={profile?.profile_photo} firstName={firstName} lastName={lastName} size="lg" />

                <div className="min-w-0">
                    <h1 className="text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-[2.5rem]">
                        {fullName}
                    </h1>
                    <p className="mt-2 text-sm text-base-content/60">{email}</p>
                </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
                {isProvider && VERIFICATION_ENABLED && (
                    <span
                        className={`flex items-center gap-1.5 ${isVerified ? "text-primary" : "text-base-content/55"}`}
                    >
                        {isVerified ? (
                            <BadgeCheck className="size-4" aria-hidden="true" />
                        ) : (
                            <Clock className="size-4" aria-hidden="true" />
                        )}
                        {isVerified ? "Verified provider" : "Verification pending"}
                    </span>
                )}

                {locationLabel ? (
                    <span className="flex items-center gap-1.5 text-base-content/55">
                        <MapPin className="size-4" aria-hidden="true" />
                        {locationLabel}
                    </span>
                ) : null}
            </div>
        </header>
    );
}
