import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { createReview } from "../api/reviews.api";
import type { ReviewPayload } from "../types/review.types";

export function useCreateReview() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (payload: ReviewPayload) => createReview(payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["providers"] });
            toast.success("Thanks! Your review has been saved.");
        },
    });
}
