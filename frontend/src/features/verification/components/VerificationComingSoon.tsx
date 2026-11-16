import { Clock } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Shown when identity verification is disabled (VERIFICATION_ENABLED=false).
 * No data is fetched from the backend; the page is purely informational.
 */
export default function VerificationComingSoon() {
    return (
        <section className="mx-auto w-full max-w-2xl px-5 py-12 sm:px-8 lg:py-16">
            <div className="text-center">
                <Clock className="size-10 mx-auto mb-4 text-base-content/20" aria-hidden="true" />
                <h1 className="text-2xl font-bold">Identity verification</h1>
                <p className="mt-2 text-lg text-base-content/60">
                    Coming soon
                </p>
                <p className="mt-4 text-sm text-base-content/70">
                    Identity verification will be available soon. Check back
                    later to verify your identity with NIN and a selfie.
                </p>
                <Link
                    to="/dashboard"
                    className="mt-6 inline-block btn btn-outline"
                >
                    Go to dashboard
                </Link>
            </div>
        </section>
    );
}
