import type { ReactNode } from "react";

type SectionCardProps = {
    title?: string;
    description?: string;
    action?: ReactNode;
    children: ReactNode;
    className?: string;
};

/**
 * Dashboard sections are separated by a hairline, not boxed. One panel style
 * keeps the page calm and makes the header action the only thing that stands
 * out on orange.
 */
export default function SectionCard({ title, description, action, children, className = "" }: SectionCardProps) {
    return (
        <section className={`border-t border-base-300 pt-8 ${className}`}>
            {(title || action) && (
                <div className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div>
                        {title && <h2 className="text-lg font-semibold tracking-tight">{title}</h2>}
                        {description && (
                            <p className="mt-1 max-w-xl text-sm leading-6 text-base-content/60">{description}</p>
                        )}
                    </div>
                    {action}
                </div>
            )}
            {children}
        </section>
    );
}
