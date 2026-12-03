
import { useAuthStore } from "@/store/auth-store";
import type {
    ApiResponse,
    AuthData,
    LoginInput,
    RegisterInput,
    User,
} from "@/types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
}

class ApiError extends Error {
    constructor(
        message: string,
        public status: number
    ) {
        super(message);
        this.name = "ApiError";
    }
}

function extractMessage(result: any): string {
    if (!result) return "Something went wrong";

    if (typeof result.message === "string") return result.message;

    if (typeof result.detail === "string") return result.detail;

    // FastAPI validation errors: detail is an array of issue objects.
    if (Array.isArray(result.detail) && result.detail.length > 0) {
        const first = result.detail[0];
        if (typeof first === "string") return first;
        if (first && typeof first.msg === "string") return first.msg;
    }

    return "Something went wrong";
}

async function readResponse<T>(response: Response): Promise<T> {
    const result = await response.json().catch(() => null);

    if (!response.ok) {
        throw new ApiError(extractMessage(result), response.status);
    }

    return result as T;
}

// Refresh the access token using the HttpOnly cookie.
let refreshPromise: Promise<boolean> | null = null;

export async function refreshSession(): Promise<boolean> {
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
        try {
            const response = await fetch(`${API_URL}/api/auth/refresh`, {
                method: "POST",
                credentials: "include",
            });

            if (!response.ok) {
                useAuthStore.getState().clearAuth();
                return false;
            }

            const result =
                await readResponse<ApiResponse<AuthData>>(response);

            useAuthStore.getState().setAuth(
                result.data.user,
                result.data.access_token
            );

            return true;
        } catch {
            useAuthStore.getState().clearAuth();
            return false;
        } finally {
            refreshPromise = null;
        }
    })();

    return refreshPromise;
}

// Register a new user.
export async function registerUser(input: RegisterInput) {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(input),
    });

    return readResponse<ApiResponse<{ user: User }>>(response);
}

// Login.
export async function loginUser(input: LoginInput) {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(input),
    });

    const result =
        await readResponse<ApiResponse<AuthData>>(response);

    useAuthStore.getState().setAuth(
        result.data.user,
        result.data.access_token
    );

    return result;
}

// Logout.
export async function logoutUser() {
    try {
        await fetch(`${API_URL}/api/auth/logout`, {
            method: "POST",
            credentials: "include",
        });
    } finally {
        useAuthStore.getState().clearAuth();
    }
}

// Authenticated API requests.
export async function apiRequest<T>(
    path: string,
    options: RequestInit = {},
    retry = true
): Promise<T> {
    const token = useAuthStore.getState().accessToken;

    const headers = new Headers(options.headers);

    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    if (options.body && !(options.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }

    const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers,
    });

    if (response.status === 401 && retry) {
        const refreshed = await refreshSession();

        if (refreshed) {
            return apiRequest<T>(path, options, false);
        }

        useAuthStore.getState().clearAuth();
    }

    return readResponse<T>(response);
}

export { ApiError };
