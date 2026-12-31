import Link from "next/link";
import { Droplet } from "lucide-react";

interface LogoProps {
  href?: string;
  className?: string;
  showWordmark?: boolean;
}

export function Logo({ href = "/", className = "", showWordmark = true }: LogoProps) {
  return (
    <Link
      href={href}
      aria-label="LifeDrop home"
      className={`inline-flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus ${className}`}
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/25">
        <Droplet aria-hidden="true" className="size-5" fill="currentColor" strokeWidth={1.5} />
      </span>
      {showWordmark ? (
        <span className="font-display text-xl font-extrabold tracking-tight text-foreground">
          Life<span className="text-brand">Drop</span>
        </span>
      ) : null}
    </Link>
  );
}
