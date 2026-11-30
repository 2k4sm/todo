import { createFileRoute, redirect } from "@tanstack/react-router";
import { AuthPage } from "@/features/auth/auth-page";
import { safeRedirect } from "@/lib/auth/client";

export const Route = createFileRoute("/signup")({
  validateSearch: (search: Record<string, unknown>) => ({
    redirect: typeof search.redirect === "string" ? search.redirect : "/",
  }),
  beforeLoad: async ({ context, search }) => {
    if (!context.auth) return;
    const { data } = await context.auth.getSession();
    if (data?.user) throw redirect({ href: safeRedirect(search.redirect) });
  },
  component: SignupRoute,
});

function SignupRoute() {
  const { redirect } = Route.useSearch();
  return <AuthPage mode="sign-up" redirectTo={redirect} />;
}
