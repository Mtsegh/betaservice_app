export interface ProviderService {
    id: number;
    service_name: string;
}

export interface ProviderLocationRef {
    code: string;
    name: string;
}

export interface ProviderLocation {
    state: ProviderLocationRef | null;
    lga: ProviderLocationRef | null;
    town: ProviderLocationRef | null;
}

export interface ProviderStats {
    average_rating: number | null;
    total_reviews: number;
}

export interface PublicProvider {
    id: number;
    name: string;
    profile_photo: string | null;
    bio: string;
    services: ProviderService[];
    location: ProviderLocation | null;
    verified: boolean;
    is_available: boolean;
    is_sponsored: boolean;
    stats: ProviderStats;
}

export interface PublicReview {
    id: number;
    rating: number;
    comment: string;
    reviewer_name: string;
    is_mine: boolean;
    created_at: string;
}

export interface PublicProviderDetail extends PublicProvider {
    reviews: PublicReview[];
    email: string;
    phone_number: string | null;
}

export interface ProviderSearchParams {
    service: number;
    state: string;
    lga?: string;
    town?: string;
    page?: number;
    page_size?: number;
}

export interface Paginated<T> {
    count: number;
    next: string | null;
    previous: string | null;
    results: T[];
}
