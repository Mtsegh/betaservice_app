import { useQuery } from "@tanstack/react-query";
import { getServices } from "../api/services.api";
import type { ServiceSummary } from "../types/service.types";

export function useGetServices() {
    return useQuery<ServiceSummary[]>({
        queryKey: ["services"],
        queryFn: getServices,
    });
}
