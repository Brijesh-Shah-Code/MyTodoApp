export interface Todo {
    id: string;
    title: string;
    description: string | null;
    is_completed: boolean;
    created_at: string;
    updated_at: string;
}

export interface TodoInput {
    title: string;
    description?: string | null;
}

export interface TodoUpdate {
    title?: string;
    description?: string | null;
    is_completed?: boolean;
}

export interface PaginationMeta {
    page: number;
    limit: number;
    total_items: number;
    total_pages: number;
    has_next: boolean;
    has_previous: boolean;
}

export interface PaginatedTodos {
    items: Todo[];
    pagination: PaginationMeta;
}