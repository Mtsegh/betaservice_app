import { useQuery } from "@tanstack/react-query";
import { getNearbyProviders } from "../api/providers.api";
import type { Paginated, PublicProvider } from "../types/provider.types";

export type NearbyProvidersParams = {
    page?: number;
    page_size?: number;
};

export function useNearbyProviders(params: NearbyProvidersParams) {
    return useQuery<Paginated<PublicProvider>, Error>({
        queryKey: ["providers", "nearby", params],
        queryFn: () => getNearbyProviders(params),
        enabled: params.page != null,
    });
}
