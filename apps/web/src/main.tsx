import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { ThemeProvider } from "next-themes";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "@/components/ui/sonner";
import { initAuth } from "@/lib/auth/client";
import { loadAppConfig } from "@/lib/auth/config";
import { routeTree } from "./routeTree.gen";
import "./index.css";

// Runtime config first: the Neon Auth URL differs per environment and the
// router's session guard needs the client before the first navigation.
const config = await loadAppConfig();
const auth = initAuth(config.neon_auth_base_url);

const queryClient = new QueryClient();
const router = createRouter({ routeTree, context: { queryClient, auth } });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById("root");
if (root) {
  createRoot(root).render(
    <StrictMode>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <QueryClientProvider client={queryClient}>
          <RouterProvider router={router} />
          <Toaster richColors />
        </QueryClientProvider>
      </ThemeProvider>
    </StrictMode>,
  );
}
