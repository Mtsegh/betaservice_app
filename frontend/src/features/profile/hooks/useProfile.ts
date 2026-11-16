import { useCurrentUser } from "@/features/auth/hooks/useAccountActions";
import { getLivingAddress, isProfileComplete } from "../utils/profile.utils";

export function useProfile() {
    const query = useCurrentUser();
    const user = query.data?.data;
    const profile = user?.profile ?? null;
    const addresses = user?.addresses ?? [];

    const complete = isProfileComplete({ profile, addresses });
    const livingAddress = getLivingAddress(addresses);

    return { ...query, user, profile, addresses, complete, livingAddress };
}