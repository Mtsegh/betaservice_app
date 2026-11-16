import { useState, type FormEvent } from "react";
import { Loader2, Star } from "lucide-react";
import type { ApiError } from "@/lib/api_error";
import { useCreateReview } from "../hooks/useCreateReview";

interface ReviewFormProps {
    providerId: number;
    initialReview?: { rating: number; comment: string } | null;
}

export default function ReviewForm({ providerId, initialReview = null }: ReviewFormProps) {
    const [rating, setRating] = useState(initialReview?.rating ?? 0);
    const [comment, setComment] = useState(initialReview?.comment ?? "");
    const [ratingError, setRatingError] = useState<string | null>(null);
    const { mutate, isPending, error, isSuccess, reset } = useCreateReview();

    const isEditing = initialReview !== null;
    const apiError = error as ApiError | null;

    function selectRating(star: number) {
        setRating(star);
        setRatingError(null);
        if (isSuccess) reset();
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (rating < 1) {
            setRatingError("Choose a rating from 1 to 5 stars.");
            return;
        }

        setRatingError(null);
        mutate({ provider: providerId, rating, comment: comment.trim() });
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="mt-8 border-t border-base-300 pt-8">
            <h3 className="font-semibold">{isEditing ? "Update your review" : "Leave a review"}</h3>
            <p className="mt-1 text-sm text-base-content/60">
                Share how this provider worked out. You can change your review later.
            </p>

            <fieldset className="mt-4">
                <legend className="text-sm font-medium">Your rating</legend>
                <div className="mt-1 flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            onClick={() => selectRating(star)}
                            aria-label={`${star} out of 5 stars`}
                            aria-pressed={rating === star}
                            className="rounded p-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                        >
                            <Star
                                className={`size-6 ${
                                    star <= rating ? "fill-secondary text-secondary" : "text-base-300"
                                }`}
                            />
                        </button>
                    ))}
                </div>
                {ratingError ? (
                    <p className="mt-1 text-sm text-error" role="alert">
                        {ratingError}
                    </p>
                ) : null}
            </fieldset>

            <div className="mt-4">
                <label htmlFor="review-comment" className="text-sm font-medium">
                    Your review (optional)
                </label>
                <textarea
                    id="review-comment"
                    className="textarea textarea-bordered mt-1 w-full"
                    rows={3}
                    maxLength={500}
                    value={comment}
                    onChange={(event) => {
                        setComment(event.target.value);
                        if (isSuccess) reset();
                    }}
                    placeholder="What was the experience like?"
                />
                <p className="mt-1 text-right text-xs text-base-content/60">{comment.length}/500</p>
            </div>

            {apiError?.message ? (
                <p className="mt-2 text-sm text-error" role="alert">
                    {apiError.message}
                </p>
            ) : null}

            {isSuccess ? (
                <p className="mt-2 text-sm text-success" role="status">
                    Your review has been saved.
                </p>
            ) : null}

            <button type="submit" className="btn btn-secondary mt-4" disabled={isPending}>
                {isPending ? (
                    <>
                        <Loader2 className="size-4 animate-spin" />
                        Saving...
                    </>
                ) : isEditing ? (
                    "Update review"
                ) : (
                    "Submit review"
                )}
            </button>
        </form>
    );
}
