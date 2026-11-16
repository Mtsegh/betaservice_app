import axios from "axios";


// axios.ts (or a separate api-error.ts)
export type FieldErrors = Record<string, string[]>;

export class ApiError extends Error {
    status?: number;
    fieldErrors: FieldErrors;

    constructor(message: string, status?: number, fieldErrors: FieldErrors = {}) {
        super(message);
        this.name = "ApiError";
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

export function toApiError(error: unknown): ApiError {
    if (error instanceof ApiError) return error;

    if (!axios.isAxiosError(error)) {
        return new ApiError(`Unexpected error: ${error}`);
    }

    // No response at all: network down, CORS failure, timeout
    if (!error.response) {
        return new ApiError("Network error. Check your connection and try again.");
    }

    const { status, data } = error.response;
    const fieldErrors: FieldErrors = {};
    let message = "Something went wrong.";

    if (data && typeof data === "object") {
        for (const [key, value] of Object.entries(data)) {
            const msgs = Array.isArray(value) ? value.map(String) : [String(value)];
            if (key === "detail") message = msgs[0];
            else if (key === "non_field_errors") message = msgs.join(" ");
            else fieldErrors[key] = msgs;
        }
    }

    return new ApiError(message, status, fieldErrors);
}

/** True only when the API rejected the request as unauthenticated/unauthorised. */
export function isAuthError(error: unknown): boolean {
    if (!(error instanceof ApiError)) return false;
    return error.status === 401 || error.status === 403;
}