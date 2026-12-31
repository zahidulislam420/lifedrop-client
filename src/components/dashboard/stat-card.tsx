import type { LucideIcon } from "lucide-react";

export interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
  className?: string;
}

export function StatCard({ label, value, hint, icon: Icon, className = "" }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl border border-border/70 bg-surface p-5 ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-sm font-medium text-muted">{label}</p>
        <span
          aria-hidden="true"
          className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground"
        >
          <Icon className="size-5" />
        </span>
      </div>
      <p className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground">
        {value}
      </p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
