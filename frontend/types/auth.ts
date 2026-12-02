export interface User {
    id: string;
    full_name: string;
    email: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface AuthData {
    access_token: string;
    token_type: string;
    expires_in: number;
    user: User;
}

export interface RegisterInput {
    full_name: string;
    email: string;
    password: string;
}

export interface LoginInput {
    email: string;
    password: string;
}


// These types match the response structures from your FastAPI authentication endpoints.