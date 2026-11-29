import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";

type Task = {
  id: number;
  title: string;
  priority: number;
  tags: string[];
  completed_at: string | null;
  due_at: string | null;
  created_at: string;
};

export const Route = createFileRoute("/")({ component: Today });

export function Today() {
  const qc = useQueryClient();
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ["tasks"],
    queryFn: async () => (await api.GET("/api/tasks")).data ?? [],
  });
  const [title, setTitle] = useState("");
  const create = useMutation({
    mutationFn: async (t: string) =>
      (await api.POST("/api/tasks", { body: { title: t, priority: 0, tags: [] } })).data,
    onMutate: async (t) => {
      await qc.cancelQueries({ queryKey: ["tasks"] });
      const prev = qc.getQueryData<Task[]>(["tasks"]);
      qc.setQueryData<Task[]>(["tasks"], (old = []) => [
        ...old,
        {
          id: -Date.now(),
          title: t,
          priority: 0,
          tags: [],
          completed_at: null,
          due_at: null,
          created_at: new Date().toISOString(),
        },
      ]);
      return { prev };
    },
    onError: (_e, _v, ctx) => qc.setQueryData(["tasks"], ctx?.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });
  const toggle = useMutation({
    mutationFn: async (id: number) =>
      (
        await api.PATCH("/api/tasks/{task_id}", {
          params: { path: { task_id: id } },
          body: { completed_at: new Date().toISOString() },
        })
      ).data,
    onSettled: () => qc.invalidateQueries({ queryKey: ["tasks"] }),
  });

  const tasks = (data ?? []) as Task[];
  const open = tasks.filter((t) => !t.completed_at);
  const done = tasks.filter((t) => t.completed_at);

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="text-2xl font-semibold mb-4">Today</h1>
      <form
        className="flex gap-2 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) {
            create.mutate(title.trim());
            setTitle("");
          }
        }}
      >
        <Input
          placeholder="Add a task…"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="min-h-11"
        />
        <Button type="submit" className="min-h-11 min-w-11">
          Add
        </Button>
      </form>
      {isPending && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      )}
      {isError && (
        <div className="text-destructive">
          Couldn't load tasks. Try again.{" "}
          <button type="button" onClick={() => refetch()}>
            Retry
          </button>
        </div>
      )}
      {!isPending && open.length === 0 && (
        <p className="text-muted-foreground">No tasks yet. Add one above.</p>
      )}
      <ul className="space-y-2">
        {open.map((t) => (
          <li key={t.id} className="flex items-center gap-2 border rounded p-2 min-h-11">
            <input type="checkbox" className="size-6" onChange={() => toggle.mutate(t.id)} />
            <span>{t.title}</span>
          </li>
        ))}
      </ul>
      {done.length > 0 && (
        <section className="mt-6">
          <h2 className="text-lg font-medium mb-2">Completed</h2>
          <ul className="space-y-2 opacity-60">
            {done.map((t) => (
              <li key={t.id} className="flex items-center gap-2 min-h-11">
                <span className="line-through">{t.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
