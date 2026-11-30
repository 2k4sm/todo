import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_app/$")({ component: NotFound });

function NotFound() {
  return (
    <main className="mx-auto max-w-2xl p-4">
      <h1 className="mb-2 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mb-4 text-muted-foreground">That page doesn&apos;t exist in Todo.</p>
      <Button asChild variant="outline" className="min-h-11">
        <Link to="/">Go to Today</Link>
      </Button>
    </main>
  );
}
