
"use client";

import {
    LayoutDashboard,
    ListTodo,
    CheckCircle2,
    Clock3,
    LogOut,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAuthStore } from "@/store/auth-store";

interface SidebarProps {
    activeFilter: string;
    onFilterChange: (filter: string) => void;
    onLogout: () => void;
}

export function Sidebar({
    activeFilter,
    onFilterChange,
    onLogout,
}: SidebarProps) {
    const user = useAuthStore((state) => state.user);

    const navigation = [
        { label: "All tasks", value: "all", icon: LayoutDashboard },
        { label: "Pending", value: "pending", icon: Clock3 },
        { label: "Completed", value: "completed", icon: CheckCircle2 },
    ];

    return (
        <aside className="flex w-full flex-col border-b bg-card p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
            <div className="mb-6 flex items-center gap-3 px-2">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <ListTodo className="size-5" />
                </div>

                <div>
                    <h1 className="font-bold">MyTasks</h1>
                    <p className="text-xs text-muted-foreground">
                        Personal workspace
                    </p>
                </div>
            </div>

            <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Workspace
            </p>

            <nav className="flex gap-2 md:flex-col">
                {navigation.map((item) => {
                    const Icon = item.icon;
                    const active = activeFilter === item.value;

                    return (
                        <Button
                            key={item.value}
                            variant={active ? "secondary" : "ghost"}
                            className="justify-start"
                            onClick={() => onFilterChange(item.value)}
                        >
                            <Icon className="mr-2 size-4" />
                            {item.label}
                        </Button>
                    );
                })}
            </nav>

            <div className="mt-6 flex items-center gap-3 border-t pt-4 md:mt-auto">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted font-semibold">
                    {user?.full_name?.charAt(0).toUpperCase() ?? "U"}
                </div>

                <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                        {user?.full_name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        {user?.email}
                    </p>
                </div>

                <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Logout"
                    onClick={onLogout}
                >
                    <LogOut className="size-4" />
                </Button>
            </div>
        </aside>
    );
}
