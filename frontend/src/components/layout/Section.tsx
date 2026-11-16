import type { ReactNode } from "react";

type SectionProps = {
    children: ReactNode;
    /** `muted` gives the page a alternating band without tinting the whole site. */
    tone?: "default" | "muted";
    className?: string;
    id?: string;
};

const TONE: Record<NonNullable<SectionProps["tone"]>, string> = {
    default: "bg-base-100",
    muted: "border-y border-base-300 bg-base-200",
};

/**
 * The site-wide vertical rhythm: one container width, one spacing scale.
 * Every public page section goes through this so sections never drift apart.
 */
export default function Section({ children, tone = "default", className = "", id }: SectionProps) {
    return (
        <section id={id} className={`${TONE[tone]} ${className}`}>
            <div className="mx-auto w-full max-w-7xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28">{children}</div>
        </section>
    );
}
