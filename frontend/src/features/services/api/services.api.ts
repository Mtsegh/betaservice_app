
import api from "@/lib/axios";
import type { ServiceSummary } from "../types/service.types";

export async function getServices(): Promise<ServiceSummary[]> {
    const response = await api.get<ServiceSummary[]>("/services/");
    return response.data;
}
