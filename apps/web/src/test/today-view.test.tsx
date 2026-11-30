import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { beforeEach, expect, test, vi } from "vitest";

const get = vi.fn();

vi.mock("@/lib/api/client", () => ({
  api: { GET: (...args: unknown[]) => get(...args), POST: vi.fn(), PATCH: vi.fn() },
}));

const { Today } = await import("@/routes/_app.index");

beforeEach(() => {
  get.mockReset();
});

test("AC-F1: the Today view renders with its empty state", async () => {
  get.mockResolvedValue({ data: [], error: undefined });
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <Today />
    </QueryClientProvider>,
  );

  expect(screen.getByRole("heading", { name: "Today" })).toBeTruthy();
  expect(screen.getByLabelText("Add a task")).toBeTruthy();
  expect(await screen.findByText("No tasks yet. Add one above.")).toBeTruthy();
});
