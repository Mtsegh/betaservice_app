import { useQuery } from "@tanstack/react-query";
import { getLGAs, getStates, getTowns } from "../api/geo.api";

export function useStates() {
    return useQuery({
        queryKey: ["geo", "states"],
        queryFn: getStates,
        staleTime: Infinity,
    });
}

export function useLGAs(stateCode?: string | null) {
    return useQuery({
        queryKey: ["geo", "lgas", stateCode],
        queryFn: () => getLGAs(stateCode!),
        enabled: Boolean(stateCode),
        staleTime: Infinity,
    });
}

export function useTowns(lgaCode?: string | null) {
    return useQuery({
        queryKey: ["geo", "towns", lgaCode],
        queryFn: () => getTowns(lgaCode!),
        enabled: Boolean(lgaCode),
        staleTime: Infinity,
    });
}
