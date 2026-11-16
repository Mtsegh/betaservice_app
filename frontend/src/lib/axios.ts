import axios, {
    type AxiosInstance,
    type AxiosRequestConfig,
    type AxiosResponse,
    type InternalAxiosRequestConfig,
} from "axios";
import { toApiError } from "./api_error";
import { notifyUnauthorized } from "./authEvents";


const StatusCode = {
    Ok: 200,
    Created: 201,
    BadRequest: 400,
    Unauthorized: 401,
    Forbidden: 403,
    TooManyRequests: 429,
    InternalServerError: 500,
}

// No default Content-Type here: axios sets application/json for object bodies and
// lets the browser add the multipart boundary when the body is FormData.
const headers: Readonly<Record<string, string | boolean>> = {
    Accept: 'application/json',
};


class API {
    private instance: AxiosInstance | null = null;

    private get api(): AxiosInstance {
        return this.instance ?? this.initAPI();
    }

    initAPI() {
        const api = axios.create({
            baseURL: import.meta.env.VITE_API_BASE_URL || '/api', // No env set so it falls back
            timeout: 20000,
            headers,
            withCredentials: true,
            withXSRFToken: true,
            xsrfCookieName: "csrftoken",
            xsrfHeaderName: "X-CSRFToken"
        });


        type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

        let refreshPromise: Promise<unknown> | null = null;

        /** Renews the access token from the HttpOnly refresh cookie, sharing one call across concurrent 401s. */
        const refreshSession = () => {
            refreshPromise ??= api
                .post("/auth/token/refresh/")
                .finally(() => { refreshPromise = null; });
            return refreshPromise;
        };

        /**
         * Only a rejected refresh token means the session is gone. A timeout, a dropped
         * connection or a server error says nothing about the refresh cookie, so those
         * must not sign the user out.
         */
        const isSessionRejected = (error: unknown) => {
            const status = toApiError(error).status;
            return status === StatusCode.Unauthorized || status === StatusCode.BadRequest;
        };

        api.interceptors.response.use((response) => response, async (error) => {
            const original = error.config as RetriableConfig | undefined;
            const status = error.response?.status;
            const isAuthRoute = /\/auth\/(login|logout|token\/refresh)\//.test(original?.url ?? "");

            if (status === StatusCode.Unauthorized && original && !original._retry && !isAuthRoute) {
                original._retry = true;
                try {
                    await refreshSession();
                } catch (refreshError) {
                    // Session is truly over: clear user state and redirect to login.
                    if (isSessionRejected(refreshError)) notifyUnauthorized();
                    return this.handleError(refreshError);
                }
                return api(original);
            }
            
            return this.handleError(error);            
        });

        const SAFE_METHODS = new Set(["get", "head", "options"]);
        let csrfPromise: Promise<unknown> | null = null;

        const hasCsrfCookie = () =>
            document.cookie.split("; ").some((c) => c.startsWith("csrftoken="));

        api.interceptors.request.use(async (config) => {
            const method = (config.method ?? "get").toLowerCase();
            // The refresh endpoint is allowed to rotate without a CSRF token from us.
            const isRefreshCall = (config.url ?? "").includes("/auth/token/refresh/");

            if (!isRefreshCall && !SAFE_METHODS.has(method) && !hasCsrfCookie()) {
                csrfPromise ??= api.get("/auth/csrf/").finally(() => { csrfPromise = null; });
                await csrfPromise;
            }
            return config;
        });
        
        this.instance = api;
        return api;
    }

    request<T = unknown>(config: AxiosRequestConfig): Promise<AxiosResponse<T>> {
        return this.api.request<T>(config);
    }

    get<T = unknown>(
        url: string,
        config?: AxiosRequestConfig
    ): Promise<AxiosResponse<T>> {
        return this.api.get<T>(url, config);
    }

    post<T = unknown>(
        url: string,
        data?: T,
        config?: AxiosRequestConfig
    ): Promise<AxiosResponse<T>> {
        return this.api.post<T>(url, data, config);
    }

    patch<T = unknown>(
        url: string,
        data?: T,
        config?: AxiosRequestConfig
    ): Promise<AxiosResponse<T>> {
        return this.api.patch<T>(url, data, config);
    }

    put<T = unknown>(
        url: string,
        data?: T,
        config?: AxiosRequestConfig
    ): Promise<AxiosResponse<T>> {
        return this.api.put<T>(url, data, config);
    }

    delete<T = unknown>(
        url: string,
        config?: AxiosRequestConfig
    ): Promise<AxiosResponse<T>> {
        return this.api.delete<T>(url, config);
    }

    // Handle global app errors
    // We can handle generic app errors depending on the status code
    private handleError(error: unknown) {
        const apiError = toApiError(error);

        switch (apiError.status) {
            case StatusCode.InternalServerError: {
                // Handle InternalServerError
                break;
            }
            case StatusCode.Forbidden: {
                // Handle Forbidden
                break;
            }
            case StatusCode.Unauthorized: {
                // Handle Unauthorized
                break;
            }
            case StatusCode.TooManyRequests: {
                // Handle TooManyRequests
                break;
            }
        }
        // console.log("API Error:", apiError.fieldErrors);
        return Promise.reject(apiError);
    }
}

const api = new API();
export default api;
