import api from "@/lib/axios";
import type { LoginForm } from "../auth.types";

export async function login(credentials: LoginForm) {
    return api.post("/auth/login/", credentials);
}