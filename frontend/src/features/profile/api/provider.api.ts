import api from "@/lib/axios";
import type { ProviderProfile } from "../types/profile.types";

export interface ProviderSetupPayload {
    services: number[];
    is_available: boolean;
}

export async function getProviderProfile(): Promise<ProviderProfile> {
    const response = await api.get<ProviderProfile>("/provider-profiles/me/");
    return response.data;
}

export async function createProviderProfile(data: ProviderSetupPayload): Promise<ProviderProfile> {
    const response = await api.post<unknown>("/provider-profiles/", data);
    return response.data as ProviderProfile;
}

export async function updateProviderProfile(data: Partial<ProviderSetupPayload>): Promise<ProviderProfile> {
    const response = await api.patch<unknown>("/provider-profiles/me/", data);
    return response.data as ProviderProfile;
}