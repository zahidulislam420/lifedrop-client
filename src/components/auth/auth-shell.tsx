import type { ReactNode } from "react";
import Link from "next/link";
import { Droplet, HeartPulse } from "lucide-react";

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

/**
 * Split layout for the login and register pages: a black brand panel with a
 * red glow and drop illustration on the left, the form on the right. The panel
 * collapses on small screens so the form gets the full width.
 */
export function AuthShell({ eyebrow, title, description, children }: AuthShellProps) {
  return (
    <section className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="hero-glow pointer-events-none absolute -top-40 right-[-12%] size-[30rem] opacity-60"
      />
      <div className="page-container relative py-8 sm:py-12 lg:py-16">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10">
          <aside className="relative hidden overflow-hidden rounded-3xl border border-border bg-ink p-8 text-on-ink lg:flex lg:flex-col lg:justify-between">
            <Link
              href="/"
              aria-label="LifeDrop home"
              className="relative inline-flex w-fit items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand text-white shadow-lg shadow-brand/30">
                <Droplet
                  aria-hidden="true"
                  className="size-5"
                  fill="currentColor"
                  strokeWidth={1.5}
                />
              </span>
              <span className="font-display text-xl font-extrabold tracking-tight text-on-ink">
                Life<span className="text-brand">Drop</span>
              </span>
            </Link>

            <div aria-hidden="true" className="relative my-10 flex flex-1 items-center justify-center">
              <div className="hero-glow absolute inset-0 m-auto size-64 rounded-full opacity-90" />
              <div className="absolute size-60 rounded-full border border-brand/25" />
              <div className="absolute size-44 rounded-full border border-brand/35 bg-brand-soft" />
              <div className="relative flex size-28 items-center justify-center rounded-full bg-brand shadow-2xl shadow-brand/40">
                <Droplet className="size-14 text-white" fill="currentColor" strokeWidth={1.5} />
              </div>
              <svg
                viewBox="0 0 240 40"
                className="absolute -bottom-2 h-8 w-64 text-brand/70"
                fill="none"
              >
                <path
                  d="M0 20h70l10-12 14 24 12-12h134"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <figure className="relative space-y-3">
              <HeartPulse className="size-6 text-brand" aria-hidden="true" />
              <blockquote className="font-display text-2xl font-bold leading-snug text-on-ink">
                “A single donation can save up to three lives.”
              </blockquote>
              <figcaption className="text-sm text-on-ink/70">
                LifeDrop community — donors across all 64 districts
              </figcaption>
            </figure>
          </aside>

          <div className="mx-auto w-full max-w-xl">
            <header className="mb-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand">
                {eyebrow}
              </p>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>
            </header>
            {children}
          </div>
        </div>
      </div>
    </section>
  );
}
