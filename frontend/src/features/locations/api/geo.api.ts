import api from "@/lib/axios";
import type { GeoLGA, GeoState, GeoTown } from "../types/geo.types";

// ---------------------------------------------------------------- //
// Geographic lookups (public, used by the cascading location step)  //
// ---------------------------------------------------------------- //

export async function getStates(): Promise<GeoState[]> {
    const response = await api.get<GeoState[]>("/profiles/geo/states/");
    return response.data;
}

export async function getLGAs(stateCode: string): Promise<GeoLGA[]> {
    const response = await api.get<GeoLGA[]>("/profiles/geo/lgas/", { params: { state: stateCode } });
    return response.data;
}

export async function getTowns(lgaCode: string): Promise<GeoTown[]> {
    const response = await api.get<GeoTown[]>("/profiles/geo/towns/", { params: { lga: lgaCode } });
    return response.data;
}
