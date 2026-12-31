import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { ROLE_LABELS, type UserRole } from "@/lib/constants";

interface AccessDeniedProps {
  role?: UserRole;
  message?: string;
}

export function AccessDenied({ role, message }: AccessDeniedProps) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-border/70 bg-surface px-6 py-14 text-center"
    >
      <span className="flex size-14 items-center justify-center rounded-2xl bg-danger-soft text-danger">
        <ShieldAlert className="size-6" aria-hidden />
      </span>
      <h1 className="mt-5 font-display text-2xl font-extrabold tracking-tight text-foreground">
        Access denied
      </h1>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
        {message ??
          `You don't have permission to view this page${
            role ? ` with your ${ROLE_LABELS[role]} account` : ""
          }. If you believe this is a mistake, contact an administrator.`}
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
      >
        Back to dashboard
      </Link>
    </div>
  );
}
