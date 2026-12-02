import { create } from "zustand";
import type { User } from "@/types/auth";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isInitialized: boolean;

    setAuth: (user: User, accessToken: string) => void;
    setAccessToken: (accessToken: string) => void;
    clearAuth: () => void;
    setInitialized: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitialized: false,

    setAuth: (user, accessToken) =>
        set({
            user,
            accessToken,
            isAuthenticated: true,
        }),

    setAccessToken: (accessToken) =>
        set({
            accessToken,
            isAuthenticated: true,
        }),

    clearAuth: () =>
        set({
            user: null,
            accessToken: null,
            isAuthenticated: false,
        }),

    setInitialized: (value) =>
        set({ isInitialized: value }),
}));