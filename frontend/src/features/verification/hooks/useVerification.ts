import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useEffect } from "react";
import { getVerificationStatus, startVerification } from "../api/verification.api";
import type {
    VerificationStatus,
    VerificationStatusResponse,
    VerificationStartResponse,
} from "../types/verification.types";

const POLL_INTERVAL_MS = 3000;
const MAX_POLL_ATTEMPTS = 60; // 3 minutes max

export interface UseVerificationReturn {
    status: VerificationStatus | null;
    outcome: string;
    attempts: number;
    maxAttempts: number;
    verifiedAt: string | null;
    isPending: boolean;
    isError: boolean;
    refetch: () => void;
}

export function useVerification(): UseVerificationReturn {
    const query = useQuery<VerificationStatusResponse>({
        queryKey: ["verification"],
        queryFn: getVerificationStatus,
        refetchInterval: 30000,
        staleTime: 10000,
    });

    const data = query.data;

    return {
        status: (data?.status as VerificationStatus) ?? null,
        outcome: data?.outcome ?? "",
        attempts: data?.attempts ?? 0,
        maxAttempts: data?.max_attempts ?? 3,
        verifiedAt: data?.verified_at ?? null,
        isPending: query.isPending,
        isError: query.isError,
        refetch: query.refetch,
    };
}

export function useStartVerification() {
    const queryClient = useQueryClient();

    return useMutation<VerificationStartResponse, Error>({
        mutationFn: startVerification,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["verification"] });
            if ("url" in data && data.url) {
                window.location.href = data.url;
            }
        },
    });
}

export function usePollVerification(
    status: VerificationStatus | null,
    refetch: () => void,
    onComplete: (finalStatus: VerificationStatus) => void
) {
    const attemptsRef = useRef(0);

    useEffect(() => {
        if (!status || status !== "pending") {
            attemptsRef.current = 0;
            return;
        }

        const timer = setInterval(async () => {
            attemptsRef.current += 1;
            if (attemptsRef.current >= MAX_POLL_ATTEMPTS) {
                clearInterval(timer);
                return;
            }
            await refetch();
        }, POLL_INTERVAL_MS);

        return () => clearInterval(timer);
    }, [status, refetch, onComplete]);
}
