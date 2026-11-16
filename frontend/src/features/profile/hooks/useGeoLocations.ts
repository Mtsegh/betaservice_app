import { useQuery } from "@tanstack/react-query";
import { getServices } from "@/features/services/api/services.api";

export function useServiceOptions() {
    const query = useQuery({
        queryKey: ["services"],
        queryFn: getServices,
    });

    const services = query.data ?? [];
    return { ...query, services };
}
