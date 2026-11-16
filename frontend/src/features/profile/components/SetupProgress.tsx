import { Check } from "lucide-react";

type SetupProgressProps = {
    steps: readonly { key: string; label: string }[];
    current: number;
    onStepClick?: (index: number) => void;
};

/**
 * Setup progress is a rail of top rules, not a row of circles. The active step
 * carries the orange, completed steps carry the trust green, and the rest stay
 * quiet so the eye always knows where it is.
 */
export default function SetupProgress({ steps, current, onStepClick }: SetupProgressProps) {
    return (
        <ol className="flex gap-3">
            {steps.map((step, index) => {
                const isDone = index < current;
                const isActive = index === current;
                const isClickable = isDone && Boolean(onStepClick);
                const rule = isActive ? "border-secondary" : isDone ? "border-primary" : "border-base-300";
                const number = isActive ? "text-secondary" : isDone ? "text-primary" : "text-base-content/40";

                return (
                    <li key={step.key} className="flex-1">
                        <button
                            type="button"
                            disabled={!isClickable}
                            onClick={() => onStepClick?.(index)}
                            aria-current={isActive ? "step" : undefined}
                            className={`block w-full border-t-2 pt-3 text-left transition-colors ${rule} ${
                                isClickable ? "cursor-pointer" : "cursor-default"
                            }`}
                        >
                            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] tabular-nums">
                                <span className={number}>{String(index + 1).padStart(2, "0")}</span>
                                {isDone ? <Check className="size-3 text-primary" aria-hidden="true" /> : null}
                            </span>
                            <span
                                className={`mt-1.5 block text-xs leading-5 ${
                                    isActive ? "text-base-content" : "text-base-content/50"
                                }`}
                            >
                                {step.label}
                            </span>
                        </button>
                    </li>
                );
            })}
        </ol>
    );
}
