export type AccountType = "customer" | "provider";

export interface ProviderStats {
    average_rating: number | null;
    total_reviews: number;
}

export interface ProviderProfile {
    id: number;
    services: number[];
    verified: boolean;
    is_available: boolean;
    is_sponsored: boolean;
    last_seen: string | null;
    stats: ProviderStats;
    created_at: string;
    updated_at: string;
}

export interface Profile {
    id: number;
    account_type: AccountType;
    bio: string;
    birth_date: string | null;
    profile_photo: string | null;
    provider_profile: ProviderProfile | null;
    created_at: string;
    updated_at: string;
}

export type { ServiceSummary } from "@/features/services/types/service.types";

export interface LivingAddress {
    id: number;
    address_type: "S";
    default: boolean;
    country: string;
    state: string;
    lga: string;
    town: string;
    street_address: string;
    apartment_address: string | null;
    postal_code: string;
    longitude: string | null;
    latitude: string | null;
}

export interface BasicProfileForm {
    account_type: AccountType;
    bio: string;
    birth_date: string;
    profile_photo?: File | null;
}

export interface ShippingAddressForm {
    state: string;
    lga: string;
    town: string;
    street_address: string;
    apartment_address?: string;
}