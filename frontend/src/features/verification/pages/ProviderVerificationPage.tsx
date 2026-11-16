import { useState } from "react";
import { Loader2, BadgeCheck, Clock, AlertTriangle, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { useVerification, useStartVerification, usePollVerification } from "../hooks/useVerification";
import type { VerificationStatus } from "../types/verification.types";
import VerificationBenefits from "../components/VerificationBenefits";
import VerificationComingSoon from "../components/VerificationComingSoon";
import { VERIFICATION_ENABLED } from "@/lib/verification";
import toast from "react-hot-toast";

const STATUS_LABELS: Record<VerificationStatus, string> = {
    not_started: "Not verified",
    pending: "Verification in progress",
    verified: "Identity verified",
    needs_review: "Under review",
    rejected: "Verification unsuccessful",
};

const STATUS_DESCRIPTIONS: Record<VerificationStatus, string> = {
    not_started: "You haven't started identity verification yet.",
    pending: "Your verification is being processed. Please complete the selfie and liveness check on the next screen.",
    verified: "Your identity has been verified. You appear higher in customer search results and can receive leads.",
    needs_review: "Your verification result is being reviewed by our team. This is not a failure.",
    rejected: "Your verification was not successful. You may be able to try again.",
};

export default function ProviderVerificationPage() {
    const { status, attempts, maxAttempts, verifiedAt, isPending, refetch } = useVerification();
    const startVerification = useStartVerification();

    const [pollEnabled, setPollEnabled] = useState(false);
    const [error, setError] = useState<string | null>(null);

    usePollVerification(status, refetch, () => {
        // Polling reached a terminal state; page will re-render from the query
    });

    const attemptsRemaining = Math.max(0, maxAttempts - attempts);
    const canRetry = attemptsRemaining > 0;

    const handleStart = () => {
        setError(null);
        startVerification.mutate(undefined, {
            onError: (err) => {
                setError(err.message);
                toast.error(err.message || "Could not start verification. Please try again.");
            },
        });
    };

    const handleRefresh = () => {
        refetch();
    };

    if (!VERIFICATION_ENABLED) {
        return <VerificationComingSoon />;
    }

    if (isPending) {
        return (
            <section className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 lg:py-16">
                <div className="text-center">
                    <Loader2 className="size-6 animate-spin mx-auto mb-4 text-primary" />
                    <h2 className="text-lg font-medium">Loading verification status...</h2>
                </div>
            </section>
        );
    }

    const currentStatus = status ?? "not_started";

    return (
        <section className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 lg:py-16">
            <div className="space-y-8">
                {currentStatus === "not_started" && (
                    <VerificationBenefits variant="banner" />
                )}

                <div className="text-center">
                    <h1 className="text-2xl font-bold">Identity Verification</h1>
                    <p className="mt-2 text-base-content/60">
                        Verify your identity with NIN and a selfie so customers can
                        trust you.
                    </p>
                    {currentStatus === "not_started" && (
                        <p className="mt-3 text-xs text-base-content/50">
                            Verification is optional. You can do this any time from your dashboard.
                        </p>
                    )}
                </div>

                <div className="border rounded-xl border-base-300 p-6 bg-base-200/50">
                    <div className="flex items-start gap-4">
                        {currentStatus === "verified" && (
                            <BadgeCheck className="size-6 shrink-0 text-success mt-0.5" />
                        )}
                        {currentStatus === "pending" && (
                            <Clock className="size-6 shrink-0 text-warning mt-0.5" />
                        )}
                        {currentStatus === "needs_review" && (
                            <AlertTriangle className="size-6 shrink-0 text-warning mt-0.5" />
                        )}
                        {currentStatus === "rejected" && (
                            <AlertCircle className="size-6 shrink-0 text-error mt-0.5" />
                        )}
                        {currentStatus === "not_started" && (
                            <Clock className="size-6 shrink-0 text-base-content/40 mt-0.5" />
                        )}
                        <div>
                            <h2 className="text-lg font-semibold">{STATUS_LABELS[currentStatus]}</h2>
                            <p className="mt-1 text-sm text-base-content/60">
                                {STATUS_DESCRIPTIONS[currentStatus]}
                            </p>
                            {verifiedAt && (
                                <p className="mt-2 text-xs text-base-content/45">
                                    Verified on {new Date(verifiedAt).toLocaleDateString()}
                                </p>
                            )}
                            {attempts > 0 && (
                                <p className="mt-1 text-xs text-base-content/45">
                                    Attempts used: {attempts} / {maxAttempts}
                                </p>
                            )}
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="p-4 rounded-lg border border-error bg-error/10 text-sm text-error">
                        {error}
                    </div>
                )}

                {currentStatus === "not_started" && (
                    <div className="space-y-4">
                        <p className="text-sm text-base-content/60">
                            We never see or store your NIN. Ninja handles the ID
                            check, selfie, and liveness check on their secure page.
                        </p>
                        <button
                            type="button"
                            onClick={handleStart}
                            disabled={startVerification.isPending}
                            className="btn btn-secondary btn-lg w-full"
                        >
                            {startVerification.isPending ? (
                                <>
                                    <Loader2 className="size-5 animate-spin" />
                                    Starting...
                                </>
                            ) : (
                                "Start verification"
                            )}
                        </button>
                    </div>
                )}

                {currentStatus === "pending" && (
                    <div className="space-y-4">
                        <p className="text-sm text-base-content/60">
                            Complete the selfie and liveness check on the verification
                            page that just opened. We&apos;ll check your status
                            automatically.
                        </p>
                        <button
                            type="button"
                            onClick={() => setPollEnabled(true)}
                            className="btn btn-outline w-full"
                        >
                            I&apos;ve completed the check
                        </button>
                        <button
                            type="button"
                            onClick={handleRefresh}
                            className="btn btn-ghost w-full text-sm"
                        >
                            Refresh status
                        </button>
                        {pollEnabled && (
                            <p className="text-xs text-base-content/45 text-center">
                                Checking status...
                            </p>
                        )}
                    </div>
                )}

                {currentStatus === "needs_review" && (
                    <div className="space-y-4">
                        <p className="text-sm text-base-content/60">
                            A team member is reviewing your result. You&apos;ll be notified
                            when a decision is made. This is not a failure.
                        </p>
                    </div>
                )}

                {currentStatus === "rejected" && (
                    <div className="space-y-4">
                        <p className="text-sm text-base-content/60">
                            {canRetry
                                ? `You can try again. Attempts remaining: ${attemptsRemaining} / ${maxAttempts}`
                                : "You&apos;ve reached the attempt limit. Contact support."}
                        </p>
                        {canRetry && (
                            <button
                                type="button"
                                onClick={handleStart}
                                disabled={startVerification.isPending}
                                className="btn btn-secondary btn-lg w-full"
                            >
                                {startVerification.isPending ? (
                                    <>
                                        <Loader2 className="size-5 animate-spin" />
                                        Starting...
                                    </>
                                ) : (
                                    "Try again"
                                )}
                            </button>
                        )}
                    </div>
                )}

                {currentStatus === "verified" && (
                    <div className="space-y-4 text-center">
                        <p className="text-sm text-success">
                            You&apos;re verified. You appear higher in customer search results.
                        </p>
                        <Link to="/dashboard" className="btn btn-outline">
                            Go to dashboard
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
