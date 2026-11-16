import { Link } from "react-router-dom";
import SectionCard from "./SectionCard";
import type { Profile } from "@/features/profile/types/profile.types";

function formatMemberSince(iso: string): string {
    return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "long" });
}

const TERM_CLASS = "text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45";
const VALUE_CLASS = "mt-2 leading-6";

type ProfileSummaryCardProps = {
    profile: Profile;
};

export default function ProfileSummaryCard({ profile }: ProfileSummaryCardProps) {
    return (
        <SectionCard
            title="About you"
            action={
                <Link to="/profile" className="text-sm font-semibold text-primary hover:underline hover:underline-offset-4">
                    Edit profile
                </Link>
            }
        >
            <dl className="grid gap-x-10 gap-y-6 text-sm sm:grid-cols-3">
                <div className="sm:col-span-3">
                    <dt className={TERM_CLASS}>Bio</dt>
                    <dd className={`${VALUE_CLASS} max-w-2xl text-base-content/80`}>
                        {profile.bio || "No bio yet."}
                    </dd>
                </div>
                <div>
                    <dt className={TERM_CLASS}>Date of birth</dt>
                    <dd className={VALUE_CLASS}>
                        {profile.birth_date ? new Date(profile.birth_date).toLocaleDateString() : "Not set"}
                    </dd>
                </div>
                <div>
                    <dt className={TERM_CLASS}>Member since</dt>
                    <dd className={VALUE_CLASS}>{formatMemberSince(profile.created_at)}</dd>
                </div>
            </dl>
        </SectionCard>
    );
}
