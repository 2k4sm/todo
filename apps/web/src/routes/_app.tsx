import { createFileRoute, Link, Outlet, redirect, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { clearAccessToken, getAuth } from "@/lib/auth/client";

export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context, location }) => {
    if (!context.auth) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    const { data } = await context.auth.getSession();
    if (!data?.user) {
      throw redirect({ to: "/login", search: { redirect: location.href } });
    }
    return { user: data.user };
  },
  component: AppLayout,
});

const navLink = "text-sm text-muted-foreground transition-colors hover:text-foreground";
const navLinkActive = { className: "text-sm font-medium text-foreground" };

function AppLayout() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();

  async function signOut() {
    await getAuth()?.signOut();
    clearAccessToken();
    await navigate({ href: "/login" });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-x-4 gap-y-2 p-4"
        >
          <div className="flex items-center gap-4">
            <span className="font-semibold tracking-tight">Todo</span>
            <Link to="/" className={navLink} activeProps={navLinkActive}>
              Today
            </Link>
            <Link to="/tasks" className={navLink} activeProps={navLinkActive}>
              All tasks
            </Link>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-sm text-muted-foreground sm:inline">
              {user.email}
            </span>
            <Button type="button" variant="ghost" size="sm" className="min-h-11" onClick={signOut}>
              Sign out
            </Button>
          </div>
        </nav>
      </header>
      <Outlet />
    </div>
  );
}
