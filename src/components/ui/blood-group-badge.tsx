import type { BloodGroup } from "@/lib/constants";

const SIZE_CLASSES = {
  sm: "size-8 rounded-lg text-xs",
  md: "size-10 rounded-xl text-sm",
  lg: "size-14 rounded-2xl text-lg",
  xl: "size-20 rounded-3xl text-2xl",
} as const;

interface BloodGroupBadgeProps {
  group: BloodGroup | string;
  size?: keyof typeof SIZE_CLASSES;
  className?: string;
}

export function BloodGroupBadge({ group, size = "md", className = "" }: BloodGroupBadgeProps) {
  return (
    <span
      aria-label={`Blood group ${group}`}
      className={`inline-flex shrink-0 items-center justify-center border border-brand/30 bg-brand-soft font-display font-bold tabular-nums text-brand-soft-foreground ${SIZE_CLASSES[size]} ${className}`}
    >
      {group}
    </span>
  );
}
