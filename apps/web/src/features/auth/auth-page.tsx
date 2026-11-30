import { AuthApiError } from "@neon/auth";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearAccessToken, getAuth, safeRedirect } from "@/lib/auth/client";

type Mode = "sign-in" | "sign-up";

const copy = {
  "sign-in": {
    title: "Welcome back",
    description: "Sign in to see your tasks.",
    submit: "Sign in",
    pending: "Signing in…",
    switchText: "New here?",
    switchLabel: "Create an account",
    switchTo: "/signup",
  },
  "sign-up": {
    title: "Create your account",
    description: "A calm, fast place for your tasks.",
    submit: "Create account",
    pending: "Creating account…",
    switchText: "Already have an account?",
    switchLabel: "Sign in",
    switchTo: "/login",
  },
} as const;

export function AuthPage({ mode, redirectTo }: { mode: Mode; redirectTo: string }) {
  const auth = getAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const text = copy[mode];

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!auth) {
      setError("Sign-in isn't configured in this environment.");
      return;
    }
    setPending(true);
    try {
      const result =
        mode === "sign-up"
          ? await auth.signUp.email({
              email,
              password,
              name: name.trim() || email.split("@")[0] || "You",
            })
          : await auth.signIn.email({ email, password });
      if (result.error) {
        setError(
          mode === "sign-in"
            ? "Invalid email or password."
            : (result.error.message ?? "Couldn't create your account. Try again."),
        );
        return;
      }
      clearAccessToken();
      navigate({ href: safeRedirect(redirectTo) });
    } catch (thrown) {
      if (thrown instanceof AuthApiError && (thrown.status === 400 || thrown.status === 401)) {
        setError(
          mode === "sign-in"
            ? "Invalid email or password."
            : thrown.message || "Couldn't create your account. Try again.",
        );
      } else {
        setError("Couldn't reach the sign-in service. Try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>
            <h1 className="text-xl font-semibold tracking-tight">{text.title}</h1>
          </CardTitle>
          <CardDescription>{text.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={onSubmit} noValidate>
            {!auth && (
              <p className="text-sm text-muted-foreground" role="status">
                Sign-in isn&apos;t configured in this environment.
              </p>
            )}
            {mode === "sign-up" && (
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  autoComplete="name"
                  className="min-h-11"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ada"
                  disabled={!auth || pending}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="min-h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                disabled={!auth || pending}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "sign-up" ? "new-password" : "current-password"}
                required
                minLength={8}
                className="min-h-11"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                disabled={!auth || pending}
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
            <Button type="submit" className="min-h-11 w-full" disabled={!auth || pending}>
              {pending ? text.pending : text.submit}
            </Button>
          </form>
          <p className="mt-4 text-sm text-muted-foreground">
            {text.switchText}{" "}
            <Link
              to={text.switchTo}
              search={{ redirect: redirectTo }}
              className="font-medium text-foreground underline-offset-4 hover:underline"
            >
              {text.switchLabel}
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
