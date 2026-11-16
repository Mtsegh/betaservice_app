import { useQuery } from "@tanstack/react-query";
import { searchProviders } from "../api/providers.api";
import type { ProviderSearchParams } from "../types/provider.types";

export function useProviderSearch(params: ProviderSearchParams) {
    return useQuery({
        queryKey: ["providers", "search", params],
        queryFn: () => searchProviders(params),
        enabled: params.service > 0 && params.state.trim().length > 0,
    });
}
