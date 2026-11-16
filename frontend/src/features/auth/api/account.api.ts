import api from "@/lib/axios";
import type {
    AuthenticatedUser,
    ChangePasswordForm,
    ForgotPasswordForm,
    ResendVerificationForm,
    ResetPasswordForm,
    VerifyEmailParams,
} from "../auth.types";

export function getCurrentUser() {
    return api.get<AuthenticatedUser>("/auth/user/");
}

export function logout() {
    return api.post("/auth/logout/");
}

export type VerifyEmailResponse = {
    detail?: string;
    data?: { detail?: string };
};

export function verifyEmail(params: VerifyEmailParams) {
    return api.get<VerifyEmailResponse>("/auth/user/verify-email/", { params });
}

export function resendVerificationEmail(form: ResendVerificationForm) {
    return api.request<{ detail?: string }>({
        url: "/auth/resend-verification/",
        method: "post",
        data: form,
    });
}

export function requestPasswordReset(form: ForgotPasswordForm) {
    return api.post("/auth/forgot-password/", form);
}

export function resetPassword(form: ResetPasswordForm) {
    return api.post("/auth/reset-password/", form);
}

export function changePassword(form: ChangePasswordForm) {
    return api.post("/auth/change-password/", form);
}