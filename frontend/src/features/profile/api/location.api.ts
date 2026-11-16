import api from "@/lib/axios";
import type { LivingAddress, ShippingAddressForm } from "../types/profile.types";

// ---------------------------------------------------------------- //
// User's living address (stored as the shipping address type)       //
// ---------------------------------------------------------------- //

export async function getLivingAddress(): Promise<LivingAddress[]> {
    const response = await api.get<LivingAddress[]>("/profiles/shipping-address/");
    return response.data;
}

export async function createShippingAddress(data: ShippingAddressForm): Promise<LivingAddress> {
    const response = await api.post<unknown>("/profiles/shipping-address/", data);
    return response.data as LivingAddress;
}

export async function updateShippingAddress(id: number, data: ShippingAddressForm): Promise<LivingAddress> {
    const response = await api.patch<unknown>(`/profiles/shipping-address/${id}/`, data);
    return response.data as LivingAddress;
}