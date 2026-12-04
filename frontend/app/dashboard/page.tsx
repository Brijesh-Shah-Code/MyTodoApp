
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";

import { useRouter } from "next/navigation";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    CheckCircle2,
    ListTodo,
    Clock3,
    CircleCheck,
} from "lucide-react";

import { toast } from "sonner";

import { useAuthStore } from "@/store/auth-store";
import { logoutUser } from "@/lib/api";

import {
    getTodos,
    createTodo,
    updateTodo,
    deleteTodo,
} from "@/lib/todo-api";

import type {
    Todo,
    TodoInput,
    PaginationMeta,
} from "@/types/todo";

import { Sidebar } from "@/components/dashboard/sidebar";
import { TodoDialog } from "@/components/dashboard/todo-dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import {
    Tabs,
    TabsList,
    TabsTrigger,
} from "@/components/ui/tabs";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

type Filter = "all" | "pending" | "completed";

export default function DashboardPage() {
    const router = useRouter();

    // Authentication state
    const user = useAuthStore((state) => state.user);

    const isAuthenticated = useAuthStore(
        (state) => state.isAuthenticated
    );

    const isInitialized = useAuthStore(
        (state) => state.isInitialized
    );

    // Pagination state
    const [page, setPage] = useState(1);
    const [pageSize, setPageSize] = useState(10);

    const [pagination, setPagination] =
        useState<PaginationMeta | null>(null);

    // Todo state
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState<Filter>("all");

    // Create / Edit dialog state
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

    // Delete confirmation dialog state
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
    const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Load paginated todos
    const loadTodos = useCallback(async () => {
        try {
            setLoading(true);

            const result = await getTodos(page, pageSize);

            setTodos(result.items);
            setPagination(result.pagination);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to load your tasks"
            );
        } finally {
            setLoading(false);
        }
    }, [page, pageSize]);

    // Redirect unauthenticated users
    useEffect(() => {
        if (isInitialized && !isAuthenticated) {
            router.replace("/login");
        }
    }, [isInitialized, isAuthenticated, router]);

    // Fetch todos when page or page size changes
    useEffect(() => {
        if (!isInitialized || !isAuthenticated) return;

        loadTodos();
    }, [isInitialized, isAuthenticated, loadTodos]);

    // Statistics
    const completedCount = todos.filter(
        (todo) => todo.is_completed
    ).length;

    const pendingCount = todos.length - completedCount;

    // Total tasks across all pages
    const totalTasks = pagination?.total_items ?? 0;

    // Search and filter current page's todos
    const filteredTodos = useMemo(() => {
        return todos.filter((todo) => {
            const searchTerm = search.toLowerCase();

            const matchesSearch =
                todo.title.toLowerCase().includes(searchTerm) ||
                (todo.description ?? "")
                    .toLowerCase()
                    .includes(searchTerm);

            const matchesFilter =
                filter === "all" ||
                (filter === "pending" && !todo.is_completed) ||
                (filter === "completed" && todo.is_completed);

            return matchesSearch && matchesFilter;
        });
    }, [todos, search, filter]);

    // Open create dialog
    function openCreateDialog() {
        setEditingTodo(null);
        setDialogOpen(true);
    }

    // Open edit dialog
    function openEditDialog(todo: Todo) {
        setEditingTodo(todo);
        setDialogOpen(true);
    }

    // Create or update todo
    async function handleSaveTodo(data: TodoInput) {
        try {
            if (editingTodo) {
                const updated = await updateTodo(editingTodo.id, data);

                setTodos((current) =>
                    current.map((todo) =>
                        todo.id === updated.id ? updated : todo
                    )
                );

                toast.success("Task updated successfully");
            } else {
                await createTodo(data);

                // New tasks appear first because backend sorts by created_at
                if (page === 1) {
                    await loadTodos();
                } else {
                    setPage(1);
                }

                toast.success("Task created successfully");
            }
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to save task"
            );

            throw error;
        }
    }

    // Toggle todo completion
    async function handleToggle(todo: Todo) {
        const previousTodos = todos;

        // Optimistic UI update
        setTodos((current) =>
            current.map((item) =>
                item.id === todo.id
                    ? {
                        ...item,
                        is_completed: !item.is_completed,
                    }
                    : item
            )
        );

        try {
            const updated = await updateTodo(todo.id, {
                is_completed: !todo.is_completed,
            });

            setTodos((current) =>
                current.map((item) =>
                    item.id === updated.id ? updated : item
                )
            );

            toast.success(
                updated.is_completed
                    ? "Task completed"
                    : "Task reopened"
            );
        } catch (error) {
            setTodos(previousTodos);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to update task"
            );
        }
    }

    // Open delete confirmation dialog
    function handleDeleteClick(todo: Todo) {
        setSelectedTodo(todo);
        setDeleteDialogOpen(true);
    }

    // Confirm and delete todo
    async function handleConfirmDelete() {
        if (!selectedTodo || isDeleting) return;

        try {
            setIsDeleting(true);

            await deleteTodo(selectedTodo.id);

            toast.success("Task deleted successfully");

            setDeleteDialogOpen(false);
            setSelectedTodo(null);

            // If this was the only task on the current page,
            // move to the previous page.
            if (todos.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                await loadTodos();
            }
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete task"
            );
        } finally {
            setIsDeleting(false);
        }
    }

    // Change page size
    function handlePageSizeChange(value: string) {
        setPageSize(Number(value));
        setPage(1);
    }

    // Change search and reset to first page
    function handleSearchChange(value: string) {
        setSearch(value);
        setPage(1);
    }

    // Change filter and reset to first page
    function handleFilterChange(value: string) {
        setFilter(value as Filter);
        setPage(1);
    }

    // Logout
    async function handleLogout() {
        try {
            await logoutUser();
        } finally {
            router.replace("/login");
        }
    }

    // Authentication loading
    if (!isInitialized || !isAuthenticated) {
        return (
            <main className="flex min-h-screen items-center justify-center">
                <Skeleton className="h-8 w-40" />
            </main>
        );
    }

    return (
        <div className="min-h-screen bg-muted/30 md:flex">

            {/* Sidebar */}
            <Sidebar
                activeFilter={filter}
                onFilterChange={handleFilterChange}
                onLogout={handleLogout}
            />

            <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-10">
                <div className="mx-auto max-w-6xl space-y-8">

                    {/* Page heading */}
                    <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-sm text-muted-foreground">
                                Your personal workspace
                            </p>

                            <h2 className="mt-1 text-3xl font-bold tracking-tight">
                                Good to see you, {user?.full_name?.split(" ")[0]}!
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Organize your work and make today productive.
                            </p>
                        </div>

                        <Button onClick={openCreateDialog}>
                            <Plus className="mr-2 size-4" />
                            New task
                        </Button>
                    </header>

                    {/* Statistics */}
                    <section className="grid gap-4 sm:grid-cols-3">
                        <StatCard
                            title="Total tasks"
                            value={totalTasks}
                            icon={<ListTodo className="size-5" />}
                            description="Across all pages"
                        />

                        <StatCard
                            title="Pending"
                            value={pendingCount}
                            icon={<Clock3 className="size-5" />}
                            description="On this page"
                        />

                        <StatCard
                            title="Completed"
                            value={completedCount}
                            icon={<CircleCheck className="size-5" />}
                            description="On this page"
                        />
                    </section>

                    {/* Task list */}
                    <section className="space-y-5">

                        {/* Search */}
                        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                            <div>
                                <h3 className="text-xl font-semibold">
                                    Your tasks
                                </h3>

                                <p className="text-sm text-muted-foreground">
                                    Manage and track your daily activities.
                                </p>
                            </div>

                            <div className="relative w-full sm:max-w-xs">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    placeholder="Search tasks..."
                                    value={search}
                                    onChange={(e) =>
                                        handleSearchChange(e.target.value)
                                    }
                                    className="pl-9"
                                />
                            </div>
                        </div>

                        {/* Filters */}
                        <Tabs
                            value={filter}
                            onValueChange={handleFilterChange}
                        >
                            <TabsList>
                                <TabsTrigger value="all">
                                    All
                                </TabsTrigger>

                                <TabsTrigger value="pending">
                                    Pending
                                </TabsTrigger>

                                <TabsTrigger value="completed">
                                    Completed
                                </TabsTrigger>
                            </TabsList>
                        </Tabs>

                        {/* Loading state */}
                        {loading ? (
                            <div className="space-y-3">
                                {[1, 2, 3].map((item) => (
                                    <Skeleton
                                        key={item}
                                        className="h-24 w-full rounded-xl"
                                    />
                                ))}
                            </div>
                        ) : filteredTodos.length === 0 ? (

                            /* Empty state */
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center px-6 py-14 text-center">
                                    <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-muted">
                                        <CheckCircle2 className="size-7 text-muted-foreground" />
                                    </div>

                                    <h4 className="font-semibold">
                                        {search || filter !== "all"
                                            ? "No matching tasks"
                                            : "Nothing here yet"}
                                    </h4>

                                    <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                                        {search || filter !== "all"
                                            ? "Try changing your search or filter."
                                            : "Create your first task and start organizing your work."}
                                    </p>

                                    {totalTasks === 0 &&
                                        !search &&
                                        filter === "all" && (
                                            <Button
                                                className="mt-5"
                                                onClick={openCreateDialog}
                                            >
                                                <Plus className="mr-2 size-4" />
                                                Create your first task
                                            </Button>
                                        )}
                                </CardContent>
                            </Card>

                        ) : (

                            /* Todo cards */
                            <div className="space-y-3">
                                {filteredTodos.map((todo) => (
                                    <Card
                                        key={todo.id}
                                        className="transition-shadow hover:shadow-sm"
                                    >
                                        <CardContent className="flex items-start gap-3 p-4 sm:items-center">

                                            {/* Completion checkbox */}
                                            <Checkbox
                                                checked={todo.is_completed}
                                                onCheckedChange={() =>
                                                    handleToggle(todo)
                                                }
                                                aria-label={`Mark ${todo.title} as ${todo.is_completed ? "pending" : "completed"}`}
                                                className="mt-1 sm:mt-0"
                                            />

                                            {/* Todo information */}
                                            <div className="min-w-0 flex-1">
                                                <p
                                                    className={
                                                        todo.is_completed
                                                            ? "wrap-break-word text-sm font-medium text-muted-foreground line-through"
                                                            : "wrap-break-word text-sm font-semibold"
                                                    }
                                                >
                                                    {todo.title}
                                                </p>

                                                {todo.description && (
                                                    <p className="mt-1 wrap-break-word text-sm text-muted-foreground">
                                                        {todo.description}
                                                    </p>
                                                )}

                                                <p className="mt-2 text-xs text-muted-foreground">
                                                    Created{" "}
                                                    {new Date(
                                                        todo.created_at
                                                    ).toLocaleDateString()}
                                                </p>
                                            </div>

                                            {/* Actions */}
                                            <div className="flex shrink-0 gap-1">

                                                {/* Edit */}
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    aria-label="Edit task"
                                                    onClick={() =>
                                                        openEditDialog(todo)
                                                    }
                                                    className="cursor-pointer"
                                                >
                                                    <Pencil className="size-4" />
                                                </Button>

                                                {/* Delete */}
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() =>
                                                        handleDeleteClick(todo)
                                                    }
                                                    aria-label="Delete task"
                                                    className="cursor-pointer"
                                                >
                                                    <Trash2 className="size-4 text-destructive" />
                                                </Button>
                                            </div>

                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}

                        {/* Pagination */}
                        {pagination && pagination.total_items > 0 && (
                            <div className="flex flex-col gap-4 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">

                                {/* Showing information */}
                                <p className="text-sm text-muted-foreground">
                                    Showing{" "}
                                    {(pagination.page - 1) * pagination.limit + 1}
                                    {" - "}
                                    {Math.min(
                                        pagination.page * pagination.limit,
                                        pagination.total_items
                                    )}
                                    {" of "}
                                    {pagination.total_items} tasks
                                </p>

                                <div className="flex flex-wrap items-center gap-3">

                                    {/* Page size */}
                                    <select
                                        value={pageSize}
                                        onChange={(event) =>
                                            handlePageSizeChange(event.target.value)
                                        }
                                        className="h-9 rounded-md border bg-background px-3 text-sm"
                                        aria-label="Tasks per page"
                                        disabled={loading}
                                    >
                                        <option value={5}>5 per page</option>
                                        <option value={10}>10 per page</option>
                                        <option value={20}>20 per page</option>
                                        <option value={50}>50 per page</option>
                                    </select>

                                    {/* Previous */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            !pagination.has_previous || loading
                                        }
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.max(1, current - 1)
                                            )
                                        }
                                    >
                                        Previous
                                    </Button>

                                    {/* Current page */}
                                    <span className="text-sm font-medium">
                                        Page {pagination.page} of {pagination.total_pages}
                                    </span>

                                    {/* Next */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            !pagination.has_next || loading
                                        }
                                        onClick={() =>
                                            setPage((current) => current + 1)
                                        }
                                    >
                                        Next
                                    </Button>

                                </div>
                            </div>
                        )}
                    </section>
                </div>
            </main>

            {/* Create / Edit Dialog */}
            <TodoDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                todo={editingTodo}
                onSave={handleSaveTodo}
            />

            {/* Delete Confirmation Dialog */}
            <AlertDialog
                open={deleteDialogOpen}
                onOpenChange={(open) => {
                    if (!isDeleting) {
                        setDeleteDialogOpen(open);

                        if (!open) {
                            setSelectedTodo(null);
                        }
                    }
                }}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Are you absolutely sure?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently
                            delete the task{" "}
                            <span className="font-semibold text-foreground">
                                "{selectedTodo?.title}"
                            </span>.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeleting}>
                            Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                            onClick={(event) => {
                                event.preventDefault();
                                handleConfirmDelete();
                            }}
                            disabled={isDeleting}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isDeleting
                                ? "Deleting..."
                                : "Delete Task"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

        </div>
    );
}

// Statistics card component
function StatCard({
    title,
    value,
    icon,
    description,
}: {
    title: string;
    value: number;
    icon: ReactNode;
    description: string;
}) {
    return (
        <Card>
            <CardContent className="flex items-center justify-between p-5">
                <div>
                    <p className="text-sm text-muted-foreground">
                        {title}
                    </p>

                    <p className="mt-2 text-3xl font-bold">
                        {value}
                    </p>

                    <p className="mt-1 text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>

                <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    {icon}
                </div>
            </CardContent>
        </Card>
    );
}
