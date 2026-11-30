import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useCreateTask, useTasks, useToggleTask } from "@/features/tasks/queries";

export const Route = createFileRoute("/_app/")({ component: Today });

export function Today() {
  const { data, isPending, isError, refetch } = useTasks();
  const create = useCreateTask();
  const toggle = useToggleTask();
  const [title, setTitle] = useState("");

  const tasks = data ?? [];
  const open = tasks.filter((task) => !task.completed_at);
  const done = tasks.filter((task) => task.completed_at);

  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">Today</h1>
      <form
        className="mb-4 flex gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          const value = title.trim();
          if (value) {
            create.mutate(value);
            setTitle("");
          }
        }}
      >
        <Input
          aria-label="Add a task"
          placeholder="Add a task…"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          className="min-h-11"
        />
        <Button type="submit" className="min-h-11 min-w-11" disabled={create.isPending}>
          Add
        </Button>
      </form>

      {isPending && (
        <div className="space-y-2" role="status" aria-busy="true">
          <span className="sr-only">Loading tasks</span>
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
      )}

      {isError && !isPending && (
        <p className="text-sm text-destructive">
          Couldn&apos;t load tasks. Try again.{" "}
          <Button type="button" variant="link" className="h-auto p-0" onClick={() => refetch()}>
            Retry
          </Button>
        </p>
      )}

      {!isPending && !isError && open.length === 0 && (
        <p className="text-muted-foreground">No tasks yet. Add one above.</p>
      )}

      <ul className="space-y-2">
        {open.map((task) => (
          <li key={task.id} className="flex min-h-11 items-center gap-3 rounded-md border p-2">
            <input
              type="checkbox"
              className="size-6 accent-foreground"
              aria-label={`Complete ${task.title}`}
              onChange={() => toggle.mutate(task)}
            />
            <span className="truncate">{task.title}</span>
          </li>
        ))}
      </ul>

      {done.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-2 text-lg font-medium">Completed</h2>
          <ul className="space-y-2 opacity-60">
            {done.map((task) => (
              <li key={task.id} className="flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  className="size-6 accent-foreground"
                  aria-label={`Reopen ${task.title}`}
                  checked
                  onChange={() => toggle.mutate(task)}
                />
                <span className="line-through">{task.title}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
}
