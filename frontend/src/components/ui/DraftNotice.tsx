import type { ReactNode } from "react";

type DraftNoticeProps = {
    children: ReactNode;
};

/**
 * Draft content is flagged the same way an error or a result is: a short rule
 * and a plain sentence, not a tinted card.
 */
export default function DraftNotice({ children }: DraftNoticeProps) {
    return (
        <p className="border-l-2 border-warning bg-warning/5 py-3 pl-4 text-sm leading-6 text-base-content/70">
            <span className="font-semibold text-warning">Draft. </span>
            {children}
        </p>
    );
}
