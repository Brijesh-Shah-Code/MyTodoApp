"use client";

import { useEffect } from "react";
import { refreshSession } from "@/lib/api";
import { useAuthStore } from "@/store/auth-store";

export function AuthProvider({
    children,
}: {
    children: React.ReactNode;
}) {
    const setInitialized = useAuthStore(
        (state) => state.setInitialized
    );

    useEffect(() => {
        async function initializeAuth() {
            try {
                await refreshSession();
            } finally {
                setInitialized(true);
            }
        }

        initializeAuth();
    }, [setInitialized]);

    return <>{children}</>;
}