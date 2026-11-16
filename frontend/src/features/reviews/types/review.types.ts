export interface Review {
    id: number;
    provider: number;
    rating: number;
    comment: string;
    reviewer_name: string;
    provider_name: string;
    created_at: string;
    updated_at: string;
}

export interface ReviewPayload {
    provider: number;
    rating: number;
    comment: string;
}
