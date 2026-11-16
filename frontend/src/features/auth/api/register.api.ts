
import api from "@/lib/axios";
import type { RegisterForm } from "../auth.types";

export async function register(userData: RegisterForm) {
    return api.post("/auth/register/", userData);
}
