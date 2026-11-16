import { Star } from "lucide-react";

type RatingDisplayProps = {
    average: number | null;
    count: number;
    /** Single line for list rows: one star, the score, and the count. */
    compact?: boolean;
};

export default function RatingDisplay({ average, count, compact = false }: RatingDisplayProps) {
    const hasRating = count > 0 && average !== null;

    if (compact) {
        if (!hasRating) {
            return <span className="text-xs text-base-content/45">No reviews yet</span>;
        }

        return (
            <span className="flex items-center gap-1.5">
                <Star className="size-3.5 fill-secondary text-secondary" aria-hidden="true" />
                <span className="text-sm font-semibold tabular-nums">{average.toFixed(1)}</span>
                <span className="text-xs text-base-content/50">({count})</span>
                <span className="sr-only">
                    out of 5, from {count} {count === 1 ? "review" : "reviews"}
                </span>
            </span>
        );
    }

    if (!hasRating) {
        return <p className="text-sm text-base-content/60">No reviews yet</p>;
    }

    const rounded = Math.round(average);

    return (
        <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-0.5" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                        key={star}
                        className={`size-4 ${star <= rounded ? "fill-secondary text-secondary" : "text-base-300"}`}
                    />
                ))}
            </span>
            <span className="text-sm font-medium">{average.toFixed(1)}</span>
            <span className="text-sm text-base-content/60">
                ({count} {count === 1 ? "review" : "reviews"})
            </span>
        </div>
    );
}
