import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createMemoryHistory, createRouter, RouterProvider } from "@tanstack/react-router";
import { render, screen, waitFor } from "@testing-library/react";
import { expect, test } from "vitest";
import { routeTree } from "@/routeTree.gen";

function renderApp(path: string) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    context: { queryClient, auth: null },
    defaultPendingMs: 0,
  });
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return router;
}

test("AC-F2: /login loads the login page", async () => {
  renderApp("/login");

  expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeTruthy();
  expect(screen.getByLabelText("Email")).toBeTruthy();
  expect(screen.getByLabelText("Password")).toBeTruthy();
  expect(screen.getByRole("link", { name: "Create an account" })).toBeTruthy();
});

test("AC-F4: a protected route without a session redirects to /login", async () => {
  const router = renderApp("/tasks");

  expect(await screen.findByRole("heading", { name: "Welcome back" })).toBeTruthy();
  await waitFor(() => expect(router.state.location.pathname).toBe("/login"));
});

test("sign-up screen asks for a name, email and password", async () => {
  renderApp("/signup");

  expect(await screen.findByRole("heading", { name: "Create your account" })).toBeTruthy();
  expect(screen.getByLabelText("Name")).toBeTruthy();
  expect(screen.getByLabelText("Email")).toBeTruthy();
  expect(screen.getByLabelText("Password")).toBeTruthy();
});
