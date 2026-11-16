
import type { LivingAddress, Profile } from "@/features/profile/types/profile.types";

export interface RegisterForm {
    first_name: string;
    last_name: string;
    email: string;
    password1: string;
    password2: string;
};

export interface LoginForm {
    email: string;
    password: string;
};

export interface VerifyEmailParams {
    uid: string;
    token: string;
}

export interface ResendVerificationForm {
    email: string;
}

export interface ForgotPasswordForm {
    identifier: string;
}

export interface ResetPasswordForm {
    user_id: string;
    field_type: "email";
    token: string;
    new_password: string;
}

export interface ChangePasswordForm {
    old_password: string;
    new_password: string;
}

export interface AuthenticatedUser {
    id: number;
    email: string;
    first_name: string;
    last_name: string;
    profile: Profile | null;
    addresses: LivingAddress[];
}
