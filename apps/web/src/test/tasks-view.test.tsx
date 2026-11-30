import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const tasks = [
  {
    id: 1,
    user_id: "u1",
    title: "Buy milk",
    priority: 0,
    tags: [],
    completed_at: null,
    due_at: null,
    created_at: "2026-11-30T00:00:00Z",
  },
  {
    id: 2,
    user_id: "u1",
    title: "Ship the login page",
    priority: 0,
    tags: [],
    completed_at: null,
    due_at: null,
    created_at: "2026-11-30T00:00:00Z",
  },
];

const get = vi.fn();

vi.mock("@/lib/api/client", () => ({
  api: { GET: (...args: unknown[]) => get(...args), PATCH: vi.fn() },
}));

const { TasksView } = await import("@/routes/_app.tasks");

function renderView() {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <TasksView />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  get.mockReset();
});

test("AC-F3: /tasks renders the All tasks view", async () => {
  get.mockResolvedValue({ data: tasks, error: undefined });
  renderView();

  expect(await screen.findByRole("heading", { name: "All tasks" })).toBeTruthy();
  expect(await screen.findByText("Buy milk")).toBeTruthy();
  expect(screen.getByText("Ship the login page")).toBeTruthy();
});

test("search narrows the list", async () => {
  get.mockResolvedValue({ data: tasks, error: undefined });
  renderView();
  await screen.findByText("Buy milk");

  fireEvent.change(screen.getByLabelText("Search tasks"), { target: { value: "login" } });

  expect(screen.queryByText("Buy milk")).toBeNull();
  expect(screen.getByText("Ship the login page")).toBeTruthy();
});

test("empty state says there is nothing yet", async () => {
  get.mockResolvedValue({ data: [], error: undefined });
  renderView();

  expect(await screen.findByText("Nothing here yet.")).toBeTruthy();
});

test("a failed request shows the error state with a retry", async () => {
  get.mockResolvedValue({ data: undefined, error: { detail: "unauthorized" } });
  renderView();

  expect(await screen.findByText(/Couldn't load tasks/)).toBeTruthy();
  expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
});
