import { useMutation, useQueryClient } from "@tanstack/react-query";
import { currentUserQueryKey } from "@/features/auth/hooks/useAccountActions";
import { createProfile, updateProfile } from "../api/profile.api";
import { createShippingAddress, updateShippingAddress } from "../api/location.api";
import { createProviderProfile, updateProviderProfile } from "../api/provider.api";
import type { BasicProfileForm, ShippingAddressForm } from "../types/profile.types";
import type { ProviderSetupPayload } from "../api/provider.api";

function useInvalidateCurrentUser() {
    const queryClient = useQueryClient();
    return () => queryClient.invalidateQueries({ queryKey: currentUserQueryKey });
}

export function useSaveProfile() {
    const invalidate = useInvalidateCurrentUser();
    return useMutation({
        mutationFn: ({ id, data }: { id?: number; data: BasicProfileForm }) =>
            id ? updateProfile(id, data) : createProfile(data),
        onSuccess: invalidate,
    });
}

export function useSaveLivingAddress() {
    const invalidate = useInvalidateCurrentUser();
    return useMutation({
        mutationFn: ({ id, data }: { id?: number; data: ShippingAddressForm }) =>
            id ? updateShippingAddress(id, data) : createShippingAddress(data),
        onSuccess: invalidate,
    });
}

export function useSaveProviderSetup() {
    const invalidate = useInvalidateCurrentUser();
    return useMutation({
        mutationFn: ({ exists, data }: { exists: boolean; data: ProviderSetupPayload }) =>
            exists ? updateProviderProfile(data) : createProviderProfile(data),
        onSuccess: invalidate,
    });
}

export function useToggleAvailability() {
    const invalidate = useInvalidateCurrentUser();
    return useMutation({
        mutationFn: (isAvailable: boolean) => updateProviderProfile({ is_available: isAvailable }),
        onSuccess: invalidate,
    });
}