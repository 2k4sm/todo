import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useTasks, useToggleTask } from "@/features/tasks/queries";

export const Route = createFileRoute("/_app/tasks")({ component: TasksRoute });

function TasksRoute() {
  return <TasksView />;
}

export function TasksView() {
  const { data, isPending, isError, refetch } = useTasks();
  const toggle = useToggleTask();
  const [search, setSearch] = useState("");

  const tasks = useMemo(() => data ?? [], [data]);
  const query = search.trim().toLowerCase();
  const visible = query ? tasks.filter((task) => task.title.toLowerCase().includes(query)) : tasks;
  const open = visible.filter((task) => !task.completed_at);
  const done = visible.filter((task) => task.completed_at);

  return (
    <main className="mx-auto max-w-2xl p-4">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">All tasks</h1>
        {!isPending && !isError && (
          <p className="text-sm text-muted-foreground">
            {tasks.filter((task) => !task.completed_at).length} open
            {" · "}
            {tasks.filter((task) => task.completed_at).length} completed
          </p>
        )}
      </div>

      <div className="mb-4">
        <Input
          type="search"
          aria-label="Search tasks"
          placeholder="Search tasks…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="min-h-11"
        />
      </div>

      {isPending && (
        <div className="space-y-2" role="status" aria-busy="true">
          <span className="sr-only">Loading tasks</span>
          {[1, 2, 3, 4].map((i) => (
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

      {!isPending && !isError && visible.length === 0 && (
        <p className="text-muted-foreground">
          {tasks.length === 0 ? "Nothing here yet." : "No tasks match your search."}
        </p>
      )}

      <ul className="space-y-2">
        {[...open, ...done].map((task) => (
          <li key={task.id} className="flex min-h-11 items-center gap-3 rounded-md border p-2">
            <input
              type="checkbox"
              className="size-6 accent-foreground"
              aria-label={task.completed_at ? `Reopen ${task.title}` : `Complete ${task.title}`}
              checked={Boolean(task.completed_at)}
              onChange={() => toggle.mutate(task)}
            />
            <span className={task.completed_at ? "truncate line-through opacity-60" : "truncate"}>
              {task.title}
            </span>
          </li>
        ))}
      </ul>
    </main>
  );
}
