import api from "@/lib/axios";
import type {
    VerificationStatusResponse,
    VerificationStartResponse,
} from "../types/verification.types";

export async function getVerificationStatus(): Promise<VerificationStatusResponse> {
    const response = await api.get<VerificationStatusResponse>(
        "/providers/me/verification/"
    );
    return response.data;
}

export async function startVerification(): Promise<VerificationStartResponse> {
    const response = await api.post<VerificationStartResponse>(
        "/providers/me/verification/start/"
    );
    return response.data;
}
