import { BadgeCheck, Star } from "lucide-react";
import EmptyState from "@/components/ui/EmptyState";
import type { PublicReview } from "@/features/providers/types/provider.types";

function formatReviewDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function ReviewList({ reviews }: { reviews: PublicReview[] }) {
    if (reviews.length === 0) {
        return (
            <EmptyState
                icon={<BadgeCheck className="size-5" />}
                title="No reviews yet"
                description="This provider has not received reviews yet. Reviews will appear here once customers leave them."
            />
        );
    }

    return (
        <ul className="divide-y divide-base-300 border-t border-base-300">
            {reviews.map((review) => (
                <li key={review.id} className="py-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="font-semibold">{review.reviewer_name}</p>
                            {review.is_mine ? (
                                <span className="text-xs font-medium text-primary">Your review</span>
                            ) : null}
                        </div>
                        <p className="text-xs text-base-content/50">{formatReviewDate(review.created_at)}</p>
                    </div>

                    <p className="mt-1.5 flex items-center gap-2" aria-label={`${review.rating} out of 5 stars`}>
                        <span className="flex items-center gap-0.5" aria-hidden="true">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                    key={star}
                                    className={`size-3.5 ${
                                        star <= review.rating ? "fill-secondary text-secondary" : "text-base-300"
                                    }`}
                                />
                            ))}
                        </span>
                        <span className="text-xs text-base-content/50">{review.rating}/5</span>
                    </p>

                    {review.comment ? (
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-base-content/70">{review.comment}</p>
                    ) : null}
                </li>
            ))}
        </ul>
    );
}
