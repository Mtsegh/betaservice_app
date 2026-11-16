import api from "@/lib/axios";
import type { Paginated, ProviderSearchParams, PublicProvider, PublicProviderDetail } from "../types/provider.types";

export async function searchProviders(params: ProviderSearchParams): Promise<Paginated<PublicProvider>> {
    const response = await api.get<Paginated<PublicProvider>>("/provider-profiles/search/", { params });
    return response.data;
}

export async function getProvider(id: number): Promise<PublicProviderDetail> {
    const response = await api.get<PublicProviderDetail>(`/provider-profiles/${id}/`);
    return response.data;
}

export async function getNearbyProviders(params: { page?: number; page_size?: number }): Promise<Paginated<PublicProvider>> {
    const response = await api.get<Paginated<PublicProvider>>("/provider-profiles/nearby/", { params });
    return response.data;
}
