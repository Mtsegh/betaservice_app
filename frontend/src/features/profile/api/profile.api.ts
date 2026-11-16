import api from "@/lib/axios";
import type { BasicProfileForm, Profile } from "../types/profile.types";

function toProfilePayload(data: BasicProfileForm): FormData | Record<string, unknown> {
    if (data.profile_photo instanceof File) {
        const formData = new FormData();
        formData.append("account_type", data.account_type);
        formData.append("bio", data.bio ?? "");
        if (data.birth_date) formData.append("birth_date", data.birth_date);
        formData.append("profile_photo", data.profile_photo);
        return formData;
    }

    const payload: Record<string, unknown> = {
        account_type: data.account_type,
        bio: data.bio ?? "",
    };
    if (data.birth_date) payload.birth_date = data.birth_date;
    return payload;
}

export async function createProfile(data: BasicProfileForm): Promise<Profile> {
    const response = await api.post<unknown>("/profiles/", toProfilePayload(data));
    return response.data as Profile;
}

export async function updateProfile(id: number, data: BasicProfileForm): Promise<Profile> {
    const response = await api.patch<unknown>(`/profiles/${id}/`, toProfilePayload(data));
    return response.data as Profile;
}