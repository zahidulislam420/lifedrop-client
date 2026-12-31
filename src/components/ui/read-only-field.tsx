import type { ReactNode } from "react";

interface ReadOnlyFieldProps {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  className?: string;
}

/** Display-only field styled like an input — for values the user cannot edit. */
export function ReadOnlyField({
  label,
  value,
  hint,
  icon,
  className = "",
}: ReadOnlyFieldProps) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <span className="px-1 text-sm font-medium text-foreground">{label}</span>
      <div className="flex min-h-11 items-center gap-2 rounded-xl border border-border bg-field px-3 py-2 text-sm text-foreground">
        {icon ? (
          <span className="shrink-0 text-muted" aria-hidden>
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1 truncate">{value}</span>
      </div>
      {hint ? <span className="px-1 text-xs text-muted">{hint}</span> : null}
    </div>
  );
}
