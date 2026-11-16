import type { ReactNode } from "react";

type SectionHeaderProps = {
    eyebrow?: string;
    title: ReactNode;
    description?: string;
    /** Rendered on the far side of the heading, aligned to its baseline. */
    action?: ReactNode;
    align?: "left" | "center";
    /** Use on dark surfaces (the ink provider band). */
    inverse?: boolean;
    /** Page headers use `h1`; section headers keep the default `h2`. */
    as?: "h1" | "h2";
};

/**
 * The one heading pattern on the site: eyebrow with a short rule, then the
 * heading, then at most one supporting line.
 *
 * Keeping a single component means every section opens the same way, which is
 * what makes the page read as a designed sequence instead of stacked blocks.
 */
export default function SectionHeader({
    eyebrow,
    title,
    description,
    action,
    align = "left",
    inverse = false,
    as: Heading = "h2",
}: SectionHeaderProps) {
    const centered = align === "center";
    const size = Heading === "h1" ? "text-[2.25rem] sm:text-5xl" : "text-3xl sm:text-[2.6rem]";

    return (
        <div
            className={`flex flex-col gap-6 ${
                centered ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"
            }`}
        >
            <div className={centered ? "mx-auto max-w-2xl" : "max-w-2xl"}>
                {eyebrow ? (
                    <p
                        className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] ${
                            centered ? "justify-center" : ""
                        } ${inverse ? "text-white/60" : "text-base-content/50"}`}
                    >
                        <span className="h-px w-6 shrink-0 bg-secondary" aria-hidden="true" />
                        {eyebrow}
                    </p>
                ) : null}

                <Heading
                    className={`mt-4 font-bold leading-[1.1] tracking-tight ${size} ${
                        inverse ? "text-white" : "text-base-content"
                    }`}
                >
                    {title}
                </Heading>

                {description ? (
                    <p
                        className={`mt-4 text-base leading-7 ${
                            inverse ? "text-neutral-content/70" : "text-base-content/70"
                        }`}
                    >
                        {description}
                    </p>
                ) : null}
            </div>

            {action ? <div className={`shrink-0 ${centered ? "" : "sm:pb-2"}`}>{action}</div> : null}
        </div>
    );
}
