
"use client";

import { useEffect, useState } from "react";
import type { Todo, TodoInput } from "@/types/todo";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface TodoDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    todo?: Todo | null;
    onSave: (data: TodoInput) => Promise<void>;
}

export function TodoDialog({
    open,
    onOpenChange,
    todo,
    onSave,
}: TodoDialogProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (open) {
            setTitle(todo?.title ?? "");
            setDescription(todo?.description ?? "");
        }
    }, [open, todo]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        if (!title.trim()) return;

        setSaving(true);

        try {
            await onSave({
                title: title.trim(),
                description: description.trim() || null,
            });

            onOpenChange(false);
        } catch {
            // The parent displays the error notification.
        } finally {
            setSaving(false);
        }
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[480px]">
                <DialogHeader>
                    <DialogTitle>
                        {todo ? "Edit task" : "Create a new task"}
                    </DialogTitle>

                    <DialogDescription>
                        {todo
                            ? "Update the details of your task."
                            : "Add a task to your personal workspace."}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="space-y-2">
                        <label htmlFor="todo-title" className="text-sm font-medium">
                            Task title
                        </label>

                        <Input
                            id="todo-title"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="What needs to be done?"
                            maxLength={200}
                            required
                            autoFocus
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="todo-description" className="text-sm font-medium">
                            Description
                        </label>

                        <Textarea
                            id="todo-description"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Add more details (optional)"
                            maxLength={1000}
                            rows={4}
                        />
                    </div>

                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={saving}
                        >
                            Cancel
                        </Button>

                        <Button type="submit" disabled={saving || !title.trim()}>
                            {saving
                                ? "Saving..."
                                : todo
                                    ? "Save changes"
                                    : "Create task"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
