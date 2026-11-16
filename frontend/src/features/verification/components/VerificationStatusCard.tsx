import { BadgeCheck, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { useVerification } from "@/features/verification/hooks/useVerification";
import { Link } from "react-router-dom";
import { VERIFICATION_ENABLED } from "@/lib/verification";

const STATUS_LABELS: Record<string, string> = {
    not_started: "Not verified",
    pending: "Verification in progress",
    verified: "Identity verified",
    needs_review: "Under review",
    rejected: "Verification unsuccessful",
};

export default function VerificationStatusCard() {
    const { status, attempts, maxAttempts, isPending } = useVerification();

    if (!VERIFICATION_ENABLED) {
        return (
            <div className="flex items-center gap-2 text-xs text-base-content/50">
                <Clock className="size-3.5" aria-hidden="true" />
                <span>Coming soon</span>
            </div>
        );
    }

    if (isPending || status === null) {
        return (
            <div className="flex items-center gap-2 text-xs text-base-content/40">
                <Clock className="size-3.5 animate-spin" aria-hidden="true" />
                <span>Loading verification status...</span>
            </div>
        );
    }

    const isVerified = status === "verified";
    const attemptsRemaining = Math.max(0, maxAttempts - attempts);
    const canRetry = attemptsRemaining > 0;

    return (
        <div className="flex items-center gap-2">
            {isVerified ? (
                <BadgeCheck className="size-3.5 text-success" aria-hidden="true" />
            ) : status === "pending" ? (
                <Clock className="size-3.5 text-warning" aria-hidden="true" />
            ) : status === "needs_review" ? (
                <AlertTriangle className="size-3.5 text-warning" aria-hidden="true" />
            ) : (
                <AlertCircle className="size-3.5 text-error" aria-hidden="true" />
            )}
            <span className="text-xs font-medium">{STATUS_LABELS[status]}</span>
            {attempts > 0 && (
                <span className="text-xs text-base-content/40">
                    • {attempts} / {maxAttempts} attempts
                </span>
            )}
            {!isVerified && (
                <Link
                    to="/verification"
                    className="text-xs text-primary underline underline-offset-4 hover:no-underline"
                >
                    {canRetry ? "Continue" : "Contact support"}
                </Link>
            )}
        </div>
    );
}
