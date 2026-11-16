import { ApiError } from "@/lib/api_error";
import type { GeoLGA, GeoState, GeoTown } from "@/features/locations/types/geo.types";
import type { LivingAddress, Profile } from "../types/profile.types";

export interface ProfileGateState {
    profile: Profile | null;
    addresses: LivingAddress[];
}

export const SETUP_STEPS = [
    { key: "role", label: "Role", description: "How will you use Betaservice?" },
    { key: "about", label: "About you", description: "A few details about your account" },
    { key: "location", label: "Your address", description: "Where you live" },
    { key: "services", label: "Your services", description: "What you offer as a provider" },
] as const;

export function getLivingAddress(addresses: LivingAddress[] | null | undefined): LivingAddress | null {
    if (!addresses || addresses.length === 0) return null;
    return addresses.find((address) => address.address_type === "S") ?? null;
}

export function isProvider(profile: Profile | null | undefined): boolean {
    return profile?.account_type === "provider";
}

/** The account must have a profile, a living address and (for providers) at least one service. */
export function isProfileComplete(state: ProfileGateState): boolean {
    const { profile, addresses } = state;

    if (!profile) return false;
    if (getLivingAddress(addresses) === null) return false;

    if (isProvider(profile)) {
        const listing = profile.provider_profile;
        if (!listing || listing.services.length === 0) return false;
    }

    return true;
}

/** Index of the first unfinished setup step, or -1 when setup is complete. */
export function firstIncompleteStep(state: ProfileGateState): number {
    if (isProfileComplete(state)) return -1;
    if (!state.profile) return 0;
    if (getLivingAddress(state.addresses) === null) return 2;
    if (isProvider(state.profile)) return 3;
    return 2;
}

export function initialsFor(...parts: (string | null | undefined)[]): string {
    const initials = parts
        .filter((part): part is string => Boolean(part && part.trim()))
        .map((part) => part.trim().charAt(0).toUpperCase())
        .slice(0, 2)
        .join("");
    return initials || "?";
}

function codeToName(codes: string | null | undefined, entries: (GeoState | GeoLGA | GeoTown)[]): string | null {
    if (!codes) return null;
    return entries.find((entry) => entry.code === codes)?.name ?? null;
}

/** Build a readable "Town, LGA, State" label from stored geo codes. */
export function formatLocation(
    address: LivingAddress | null | undefined,
    geo: { states: GeoState[]; lgas: GeoLGA[]; towns: GeoTown[] },
): string {
    if (!address) return "";

    const town = codeToName(address.town, geo.towns);
    const lga = codeToName(address.lga, geo.lgas);
    const state = codeToName(address.state, geo.states);

    return [town, lga, state].filter(Boolean).join(", ");
}

export function toDateInputValue(date: string | null | undefined): string {
    if (!date) return "";
    return date.slice(0, 10);
}

export function describeApiError(error: unknown): string {
    if (error instanceof ApiError) {
        const fieldMessages = Object.values(error.fieldErrors).flat();
        if (fieldMessages.length > 0) return fieldMessages.join(" ");
        return error.message;
    }
    if (error instanceof Error) return error.message;
    return "Something went wrong. Please try again.";
}