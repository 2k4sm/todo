import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { motion } from "motion/react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/")({ component: Home });

export function Home() {
  const health = useQuery({
    queryKey: ["health"],
    queryFn: async () => (await api.GET("/api/healthz")).data,
  });
  return (
    <main className="mx-auto max-w-2xl p-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>
              <h1 className="text-3xl font-semibold tracking-tight">Todo</h1>
            </CardTitle>
            <CardDescription>
              A fast, clean web app for tracking your own tasks, with per-user accounts.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {health.isPending ? (
              <Skeleton className="h-6 w-24" />
            ) : (
              <Badge variant={health.data?.status === "ok" ? "default" : "destructive"}>
                API {health.data?.status ?? "unreachable"}
              </Badge>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </main>
  );
}
