import { AlertTriangle } from "lucide-react";

type ErrorStateProps = {
    title?: string;
    description?: string;
    onRetry?: () => void;
};

/**
 * Errors read like the draft and empty notes: a short rule and plain words.
 * Retry stays outlined so the orange on the page still belongs to the one
 * primary action.
 */
export default function ErrorState({
    title = "Something went wrong",
    description = "We could not load your dashboard. Please try again.",
    onRetry,
}: ErrorStateProps) {
    return (
        <div className="border-l-2 border-error py-1 pl-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-base-content">
                <AlertTriangle className="size-4 shrink-0 text-error" aria-hidden="true" />
                {title}
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-base-content/60">{description}</p>
            {onRetry && (
                <button type="button" className="btn btn-outline btn-sm mt-4" onClick={onRetry}>
                    Try again
                </button>
            )}
        </div>
    );
}
