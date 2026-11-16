import type { ReactNode } from "react";
import ProfileAvatar from "@/features/profile/components/ProfileAvatar";

type DashboardHeaderProps = {
    firstName: string;
    lastName: string;
    email: string;
    photo?: string | null;
    roleLabel: string;
    subtitle: string;
    actions?: ReactNode;
};

/**
 * The dashboard opens the same way every public page does: a small eyebrow,
 * then the person's name at page-heading size. The role is folded into the
 * eyebrow so the heading itself stays a name, not a status message.
 */
export default function DashboardHeader({
    firstName,
    lastName,
    email,
    photo,
    roleLabel,
    subtitle,
    actions,
}: DashboardHeaderProps) {
    const fullName = [firstName, lastName].filter(Boolean).join(" ") || email;

    return (
        <header className="border-b border-base-300 pb-10">
            <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-base-content/50">
                        <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                        {roleLabel} account
                    </p>

                    <div className="mt-5 flex items-center gap-4 sm:gap-5">
                        <ProfileAvatar
                            photo={photo}
                            firstName={firstName}
                            lastName={lastName}
                            size="lg"
                        />
                        <h1 className="min-w-0 text-3xl font-extrabold leading-[1.05] tracking-tight sm:text-[2.5rem]">
                            {fullName}
                        </h1>
                    </div>

                    <p className="mt-4 text-base leading-7 text-base-content/70">{subtitle}</p>
                </div>

                {actions ? <div className="flex flex-wrap gap-2 sm:pb-1">{actions}</div> : null}
            </div>
        </header>
    );
}
