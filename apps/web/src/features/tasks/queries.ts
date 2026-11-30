import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Task = components["schemas"]["TaskRead"];

const TASKS_KEY = ["tasks"] as const;

async function fetchTasks(): Promise<Task[]> {
  const { data, error } = await api.GET("/api/tasks");
  if (error) throw new Error("Couldn't load tasks. Try again.");
  return data ?? [];
}

export function useTasks() {
  return useQuery({ queryKey: TASKS_KEY, queryFn: fetchTasks });
}

export function useCreateTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (title: string) => {
      const { data, error } = await api.POST("/api/tasks", {
        body: { title, priority: 0, tags: [] },
      });
      if (error) throw error;
      return data;
    },
    onMutate: async (title) => {
      await qc.cancelQueries({ queryKey: TASKS_KEY });
      const prev = qc.getQueryData<Task[]>(TASKS_KEY);
      qc.setQueryData<Task[]>(TASKS_KEY, (old = []) => [
        ...old,
        {
          id: -Date.now(),
          user_id: "pending",
          title,
          priority: 0,
          tags: [],
          completed_at: null,
          due_at: null,
          created_at: new Date().toISOString(),
        },
      ]);
      return { prev };
    },
    onError: (_error, _title, ctx) => {
      if (ctx?.prev) qc.setQueryData(TASKS_KEY, ctx.prev);
      toast.error("Couldn't add the task. Try again.");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useToggleTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (task: Task) => {
      const { data, error } = await api.PATCH("/api/tasks/{task_id}", {
        params: { path: { task_id: task.id } },
        body: { completed_at: task.completed_at ? null : new Date().toISOString() },
      });
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, task) => {
      if (!task.completed_at) toast.success("Task completed");
    },
    onError: () => toast.error("Couldn't update the task. Try again."),
    onSettled: () => qc.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}
