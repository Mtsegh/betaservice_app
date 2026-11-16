import type { ReactNode } from "react";

type StatTileProps = {
    label: string;
    value: ReactNode;
    hint?: string;
};

/**
 * A stat is a number, not a card. The top rule groups the four values into one
 * row so they can be read in a single pass.
 */
export default function StatTile({ label, value, hint }: StatTileProps) {
    return (
        <div className="border-t border-base-300 pt-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">{label}</p>
            <p className="mt-3 text-[2rem] font-extrabold leading-none tabular-nums tracking-tight">{value}</p>
            {hint ? <p className="mt-2 text-xs leading-5 text-base-content/50">{hint}</p> : null}
        </div>
    );
}
