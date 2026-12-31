"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { LogIn } from "lucide-react";
import { Button } from "@heroui/react";
import { TextFormField } from "@/components/forms/text-form-field";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingState } from "@/components/ui/states";
import { ApiError, apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { applyServerErrors } from "@/lib/form";
import type { User } from "@/lib/types";
import { loginSchema, type LoginValues } from "@/lib/validators";

/** Only allow same-site absolute paths as a post-login destination. */
function safeNext(next: string | null): string {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return "/dashboard";
  return next;
}

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next");
  const { user, loading, setUser } = useAuth();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setError,
    formState: { isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  // Already signed in (or just signed in): send the user on to their destination.
  useEffect(() => {
    if (!loading && user) {
      router.replace(safeNext(next));
    }
  }, [loading, user, next, router]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const signedIn = await apiFetch<User>("/auth/login", {
        method: "POST",
        body: values,
      });
      setUser(signedIn);
      toast({
        title: `Welcome back, ${signedIn.name.split(" ")[0]}!`,
        description: "You are signed in to LifeDrop.",
        variant: "success",
      });
      router.replace(safeNext(next));
      router.refresh();
    } catch (err) {
      if (applyServerErrors(err, setError)) return;
      const message = errorMessage(err, "We couldn't sign you in. Please try again.");
      // Blocked accounts (403) and credential errors deserve a visible inline alert.
      if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
        setFormError(message);
      } else {
        toast({ title: "Sign in failed", description: message, variant: "error" });
      }
    }
  });

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-6 sm:p-8">
        <LoadingState label="Checking your session…" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-6 text-center sm:p-8">
        <p className="text-sm text-muted">
          You are already signed in as{" "}
          <span className="font-semibold text-foreground">{user.email}</span>. Taking you to
          your dashboard…
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-surface p-6 shadow-xl shadow-black/5 sm:p-8">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <TextFormField
          control={control}
          name="email"
          label="Email"
          type="email"
          placeholder="you@example.com"
          autoComplete="email"
          isRequired
        />
        <TextFormField
          control={control}
          name="password"
          label="Password"
          type="password"
          placeholder="Your password"
          autoComplete="current-password"
          isRequired
        />

        <Button
          type="submit"
          variant="primary"
          fullWidth
          isPending={isSubmitting}
          className="mt-2"
        >
          <LogIn aria-hidden="true" className="size-4" />
          Login
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        New to LifeDrop?{" "}
        <Link
          href="/register"
          className="font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
