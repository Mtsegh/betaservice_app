import type { ReactNode } from "react";
import PageShell from "./PageShell";
import DraftNotice from "@/components/ui/DraftNotice";
import { siteConfig } from "@/lib/siteConfig";

export type LegalSectionData = {
    id: string;
    title: string;
    body: ReactNode;
};

type LegalDocumentProps = {
    title: string;
    description: string;
    sections: LegalSectionData[];
    draftNotice?: string;
};

/**
 * Legal pages share one reading layout: a quiet contents rail on the left and
 * a single measured column on the right. Long copy is the one place on the site
 * where a narrow measure matters more than filling the grid.
 */
export default function LegalDocument({ title, description, sections, draftNotice }: LegalDocumentProps) {
    return (
        <PageShell eyebrow="Legal" title={title} description={description}>
            <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-20">
                <nav
                    aria-label="On this page"
                    className="hidden h-fit border-t border-base-300 pt-5 lg:sticky lg:top-28 lg:block"
                >
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                        On this page
                    </p>
                    <ul className="mt-4 space-y-2.5 text-sm">
                        {sections.map((section) => (
                            <li key={section.id}>
                                <a
                                    href={`#${section.id}`}
                                    className="text-base-content/60 transition-colors hover:text-base-content hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                >
                                    {section.title}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="max-w-3xl">
                    <p className="text-sm text-base-content/50">Last updated {siteConfig.lastUpdated}</p>

                    {draftNotice ? (
                        <div className="mt-6">
                            <DraftNotice>{draftNotice}</DraftNotice>
                        </div>
                    ) : null}

                    <div className="mt-10 space-y-10">
                        {sections.map((section) => (
                            <section
                                key={section.id}
                                id={section.id}
                                className="scroll-mt-28 border-t border-base-300 pt-6"
                            >
                                <h2 className="text-lg font-semibold tracking-tight">{section.title}</h2>
                                <div className="mt-3 space-y-3 text-sm leading-7 text-base-content/75">
                                    {section.body}
                                </div>
                            </section>
                        ))}
                    </div>
                </div>
            </div>
        </PageShell>
    );
}
