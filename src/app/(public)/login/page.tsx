import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { LoadingState } from "@/components/ui/states";

export const metadata: Metadata = {
  title: "Login",
  description:
    "Sign in to your LifeDrop account to post blood donation requests, respond to pending requests and manage your profile.",
};

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to LifeDrop"
      description="Sign in to post a blood donation request, respond to a pending one, or update your donor profile."
    >
      <Suspense
        fallback={
          <div className="rounded-2xl border border-border/70 bg-surface p-6 sm:p-8">
            <LoadingState label="Loading sign-in form…" />
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </AuthShell>
  );
}
