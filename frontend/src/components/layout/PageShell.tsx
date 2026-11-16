import type { ReactNode } from "react";
import SectionHeader from "@/components/ui/SectionHeader";

type PageShellProps = {
    eyebrow: string;
    title: string;
    description?: string;
    /** Optional page-level action, e.g. a primary CTA. */
    action?: ReactNode;
    children: ReactNode;
};

/**
 * The frame for every non-listing page: a full-width title band closed by a
 * hairline, then one body container on the site rhythm. Hiding the header in
 * one component means About, Help and the legal pages all start alike.
 */
export default function PageShell({ eyebrow, title, description, action, children }: PageShellProps) {
    return (
        <div className="bg-base-100">
            <header className="border-b border-base-300">
                <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-12 sm:px-8 lg:px-12 lg:pb-14 lg:pt-16">
                    <SectionHeader
                        as="h1"
                        eyebrow={eyebrow}
                        title={title}
                        description={description}
                        action={action}
                    />
                </div>
            </header>

            <div className="mx-auto w-full max-w-7xl px-5 py-14 sm:px-8 lg:px-12 lg:py-20">{children}</div>
        </div>
    );
}
