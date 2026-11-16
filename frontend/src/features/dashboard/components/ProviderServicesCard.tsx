import { Wrench } from "lucide-react";
import { Link } from "react-router-dom";
import SectionCard from "./SectionCard";
import EmptyState from "@/components/ui/EmptyState";
import RatingDisplay from "@/components/ui/RatingDisplay";

type ProviderServicesCardProps = {
    services: string[];
    averageRating: number | null;
    totalReviews: number;
};

export default function ProviderServicesCard({
    services,
    averageRating,
    totalReviews,
}: ProviderServicesCardProps) {
    return (
        <SectionCard title="Services and reputation" description="What you offer and how customers rate you.">
            <div className="space-y-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                        Services you offer
                    </p>
                    {services.length > 0 ? (
                        <ul className="mt-3 grid gap-x-12 sm:grid-cols-2">
                            {services.map((name) => (
                                <li
                                    key={name}
                                    className="flex items-center gap-3 border-b border-base-300 py-3 text-sm"
                                >
                                    <span className="h-px w-4 shrink-0 bg-base-300" aria-hidden="true" />
                                    {name}
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <div className="mt-3">
                            <EmptyState
                                icon={<Wrench className="size-5" />}
                                title="No services listed"
                                description="Add the services you offer so customers can find you."
                                action={
                                    <Link to="/profile" className="btn btn-outline btn-sm">
                                        Manage services
                                    </Link>
                                }
                            />
                        </div>
                    )}
                </div>

                <div className="border-t border-base-300 pt-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-base-content/45">
                        Reputation
                    </p>
                    <div className="mt-3">
                        <RatingDisplay average={averageRating} count={totalReviews} />
                    </div>
                </div>
            </div>
        </SectionCard>
    );
}
