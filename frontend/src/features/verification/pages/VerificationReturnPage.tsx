import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useVerification, usePollVerification } from "../hooks/useVerification";
import { VERIFICATION_ENABLED } from "@/lib/verification";

export default function VerificationReturnPage() {
    const navigate = useNavigate();
    const { status, isPending, refetch } = useVerification();

    usePollVerification(status, refetch, (finalStatus) => {
        if (finalStatus === "verified") {
            navigate("/verification", { replace: true });
        } else if (finalStatus === "needs_review") {
            navigate("/verification", { replace: true });
        } else if (finalStatus === "rejected") {
            navigate("/verification", { replace: true });
        }
    });

    if (!VERIFICATION_ENABLED) {
        navigate("/verification", { replace: true });
        return null;
    }

    if (isPending || status === null) {
        return (
            <div className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 lg:py-16">
                <div className="text-center">
                    <Loader2 className="size-6 animate-spin mx-auto mb-4 text-primary" />
                    <h2 className="text-lg font-medium">Checking your result...</h2>
                    <p className="text-sm text-base-content/60">
                        Please wait while we confirm your verification.
                    </p>
                </div>
            </div>
        );
    }

    // Already have a result; redirect to the main page which will render it.
    navigate("/verification", { replace: true });
    return null;
}
