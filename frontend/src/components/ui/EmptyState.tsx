import type { ReactNode } from "react";

type EmptyStateProps = {
    icon: ReactNode;
    title: string;
    description: string;
    action?: ReactNode;
};

/**
 * An empty state is a note, not a card. A single rule on the left keeps it in
 * the same editorial rhythm as the sections that contain it.
 */
export default function EmptyState({ icon, title, description, action }: EmptyStateProps) {
    return (
        <div className="border-l-2 border-base-300 py-1 pl-5">
            <div className="flex items-center gap-2 text-base-content/45">
                {icon}
                <p className="text-sm font-semibold text-base-content">{title}</p>
            </div>
            <p className="mt-2 max-w-sm text-sm leading-6 text-base-content/60">{description}</p>
            {action && <div className="mt-4">{action}</div>}
        </div>
    );
}
