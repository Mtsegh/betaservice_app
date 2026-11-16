import { useQuery } from "@tanstack/react-query";
import { getProvider } from "../api/providers.api";

export function useProvider(id: number | undefined) {
    return useQuery({
        queryKey: ["providers", "detail", id],
        queryFn: () => getProvider(id as number),
        enabled: id !== undefined && id > 0,
    });
}
