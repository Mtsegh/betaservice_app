import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
    changePassword,
    getCurrentUser,
    logout,
    requestPasswordReset,
    resendVerificationEmail,
    resetPassword,
    verifyEmail,
} from "../api/account.api";
import type {
    ChangePasswordForm,
    ForgotPasswordForm,
    ResendVerificationForm,
    ResetPasswordForm,
} from "../auth.types";

export const currentUserQueryKey = ["auth", "current-user"] as const;

export function useCurrentUser() {
    return useQuery({
        queryKey: currentUserQueryKey,
        queryFn: getCurrentUser,
        retry: false,
        staleTime: 30_000,
    });
}

export function useVerifyEmail(uid?: string, token?: string) {
    return useQuery({
        queryKey: ["auth", "verify-email", uid, token],
        queryFn: () => verifyEmail({ uid: uid!, token: token! }),
        enabled: Boolean(uid && token),
        retry: false,
    });
}

export function useResendVerification() {
    return useMutation({
        mutationFn: (form: ResendVerificationForm) => resendVerificationEmail(form),
    });
}

export function useForgotPassword() {
    return useMutation({
        mutationFn: (form: ForgotPasswordForm) => requestPasswordReset(form),
    });
}

export function useResetPassword() {
    return useMutation({
        mutationFn: (form: ResetPasswordForm) => resetPassword(form),
    });
}

export function useChangePassword() {
    return useMutation({
        mutationFn: (form: ChangePasswordForm) => changePassword(form),
    });
}

export function useLogout() {
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    return useMutation({
        mutationFn: logout,
        onSettled: () => {
            queryClient.removeQueries({ queryKey: currentUserQueryKey });
            toast.success("You have been signed out.");
            navigate("/login", { replace: true });
        },
    });
}