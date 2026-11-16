import { BadgeCheck, Clock, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { VERIFICATION_ENABLED } from "@/lib/verification";

type VerificationBenefitsProps = {
    variant?: "banner" | "callout";
};

export default function VerificationBenefits({ variant = "callout" }: VerificationBenefitsProps) {
    const isBanner = variant === "banner";

    if (!VERIFICATION_ENABLED) {
        return (
            <section className="border border-base-300 rounded-xl p-5 sm:p-7 gap-4 bg-secondary/[0.03] flex flex-col gap-3">
                <div className="flex items-start gap-3">
                    <div className="size-4 shrink-0 mt-0.5">
                        <Clock className="size-full text-base-content/30" aria-hidden="true" />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold tracking-tight">Coming soon</h3>
                        <p className="mt-1 text-xs text-base-content/60 leading-relaxed">
                            Identity verification will be available soon. Check
                            back later to verify your identity with NIN and a
                            selfie.
                        </p>
                    </div>
                </div>
            </section>
        );
    }

    return (
        <section
            className={[
                "border border-base-300 rounded-xl p-5 sm:p-7 gap-4",
                isBanner ? "bg-base-100 flex flex-col md:flex-row items-start md:items-center justify-between" : "bg-secondary/[0.03] flex flex-col gap-3",
            ]
                .join(" ")
                .trim()}
        >
            <div className={isBanner ? "flex flex-col gap-2" : "flex items-start gap-3"}>
                <div className="size-4 shrink-0 mt-0.5">
                    <BadgeCheck className="size-full text-success" aria-hidden="true" />
                </div>
                <div>
                    <h3 className="text-sm font-semibold tracking-tight">Get verified to get hired</h3>
                    <p className="mt-1 text-xs text-base-content/60 leading-relaxed">
                        Verified providers rank higher in customer search results and
                        receive more job requests. A verified badge shows on your profile.
                    </p>
                    <ul className="mt-2 space-y-1 text-xs text-base-content/70 list-disc pl-4">
                        <li className="flex items-start gap-2">
                            <ShieldCheck className="size-3.5 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                            Appear higher in search results
                        </li>
                        <li className="flex items-start gap-2">
                            <ShieldCheck className="size-3.5 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                            Receive job requests from verified customers
                        </li>
                        <li className="flex items-start gap-2">
                            <ShieldCheck className="size-3.5 shrink-0 mt-0.5 text-success" aria-hidden="true" />
                            Show a verified badge on your profile
                        </li>
                    </ul>
                </div>
            </div>
            {isBanner ? (
                <div className="flex items-end gap-3 w-full md:w-auto">
                    <p className="text-xs text-base-content/50">
                        Takes about 2 minutes. You need your NIN and a selfie. We never
                        see or store your NIN.
                    </p>
                    <Link to="/verification" className="btn btn-secondary btn-sm">
                        Verify my identity
                    </Link>
                </div>
            ) : (
                <p className="text-xs text-base-content/50 max-w-sm">
                    Takes about 2 minutes. You need your NIN and a selfie. We never see
                    or store your NIN.
                </p>
            )}
        </section>
    );
}
