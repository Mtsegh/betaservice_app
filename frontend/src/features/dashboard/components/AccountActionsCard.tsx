import QuickActionCard from "./QuickActionCard";
import SectionCard from "./SectionCard";

export default function AccountActionsCard() {
    return (
        <SectionCard title="Account" description="Manage your personal details and security.">
            <div className="grid gap-x-12 sm:grid-cols-2">
                <QuickActionCard
                    to="/profile"
                    title="Your profile"
                    description="Edit your details, photo and address"
                />
                <QuickActionCard
                    to="/change-password"
                    title="Change password"
                    description="Update your account credentials"
                />
            </div>
        </SectionCard>
    );
}
