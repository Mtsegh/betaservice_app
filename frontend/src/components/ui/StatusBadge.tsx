import type { ReactNode } from "react";

export type BadgeTone = "success" | "warning" | "neutral" | "primary";

/**
 * Quiet tinted pills: the tint carries the meaning, the text stays readable
 * at small sizes, and the icon is the only saturated element.
 */
const TONE_CLASS: Record<BadgeTone, string> = {
    success: "bg-primary/10 ring-primary/15 [&>svg]:text-primary",
    warning: "bg-warning/10 ring-warning/20 [&>svg]:text-warning",
    neutral: "bg-base-200 ring-base-300 [&>svg]:text-base-content/50",
    primary: "bg-secondary/10 ring-secondary/20 [&>svg]:text-secondary",
};

type StatusBadgeProps = {
    tone?: BadgeTone;
    icon?: ReactNode;
    children: ReactNode;
};

export default function StatusBadge({ tone = "neutral", icon, children }: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium text-base-content/80 ring-1 ring-inset ${TONE_CLASS[tone]}`}
        >
            {icon}
            {children}
        </span>
    );
}
