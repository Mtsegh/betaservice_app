import api from "@/lib/axios";
import type { Review, ReviewPayload } from "../types/review.types";

export async function createReview(payload: ReviewPayload): Promise<Review> {
    const response = await api.request<Review>({
        method: "post",
        url: "/reviews/",
        data: payload,
    });
    return response.data;
}
