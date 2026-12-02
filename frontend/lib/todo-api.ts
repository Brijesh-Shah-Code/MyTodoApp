
import { apiRequest } from "@/lib/api";

import type { ApiResponse } from "@/types/auth";
import type {
    Todo,
    TodoInput,
    TodoUpdate,
    PaginatedTodos,
} from "@/types/todo";

// Get paginated todos
export async function getTodos(
    page: number = 1,
    limit: number = 10
): Promise<PaginatedTodos> {
    const response = await apiRequest<ApiResponse<PaginatedTodos>>(
        `/api/todos?page=${page}&limit=${limit}`
    );

    return response.data;
}

// Create todo
export async function createTodo(
    input: TodoInput
): Promise<Todo> {
    const response = await apiRequest<ApiResponse<Todo>>(
        "/api/todos",
        {
            method: "POST",
            body: JSON.stringify(input),
        }
    );

    return response.data;
}

// Update todo
export async function updateTodo(
    id: string,
    input: TodoUpdate
): Promise<Todo> {
    const response = await apiRequest<ApiResponse<Todo>>(
        `/api/todos/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify(input),
        }
    );

    return response.data;
}

// Delete todo
export async function deleteTodo(id: string) {
    return apiRequest<ApiResponse<null>>(
        `/api/todos/${id}`,
        {
            method: "DELETE",
        }
    );
}
