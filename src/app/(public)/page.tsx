import type { Metadata } from "next";
import {
  ArrowRight,
  ClipboardList,
  HeartHandshake,
  Search,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { BloodCompatibility } from "@/components/home/blood-compatibility";
import { ContactSection } from "@/components/home/contact-section";
import { FeaturedRequests } from "@/components/home/featured-requests";
import { HeroArt } from "@/components/home/hero-art";
import { SectionHeading } from "@/components/ui/page-header";

export const metadata: Metadata = {
  title: { absolute: "LifeDrop — Give blood. Give life." },
  description:
    "LifeDrop connects blood donors with people who need blood across Bangladesh. Post a request, find donors near you, and save a life.",
};

const PRIMARY_LINK =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand px-6 text-sm font-semibold text-accent-foreground shadow-lg shadow-brand/25 transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";
const SECONDARY_LINK =
  "inline-flex h-12 items-center justify-center gap-2 rounded-full border border-border bg-surface px-6 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

const STEPS = [
  {
    number: "01",
    title: "Search for donors",
    description:
      "Filter active donors by blood group, district and upazila — no account needed to look around.",
    icon: Search,
  },
  {
    number: "02",
    title: "Post a request",
    description:
      "Tell us who needs blood, where and when. Your request goes live for donors to see instantly.",
    icon: ClipboardList,
  },
  {
    number: "03",
    title: "Donate & save a life",
    description:
      "A donor accepts your request, meets you at the hospital, and you mark the donation as done.",
    icon: HeartHandshake,
  },
];

const TRUST_POINTS = [
  { value: "8", label: "blood groups" },
  { value: "64", label: "districts" },
  { value: "497", label: "upazilas" },
];

export default function HomePage() {
  return (
    <>
      {/* ─── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden border-b border-border">
        <div aria-hidden className="bg-dot-grid absolute inset-0 opacity-70" />
        <div aria-hidden className="hero-glow pointer-events-none absolute inset-0" />
        <div className="page-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-soft px-3.5 py-1.5 text-xs font-semibold tracking-wide text-brand-soft-foreground">
              <Sparkles className="size-3.5" aria-hidden />
              Blood donation network · Bangladesh
            </p>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Give blood.
              <br />
              <span className="text-gradient-brand">Give life.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Every drop counts. LifeDrop connects donors with people who need blood — post
              a request, find a matching donor near you, and show up when it matters most.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/register" className={PRIMARY_LINK}>
                <UserPlus className="size-4" aria-hidden />
                Join as a donor
              </Link>
              <Link href="/search" className={SECONDARY_LINK}>
                <Search className="size-4" aria-hidden />
                Search Donors
              </Link>
            </div>

            <dl className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
              {TRUST_POINTS.map((point) => (
                <div key={point.label} className="flex items-baseline gap-2">
                  <dt className="sr-only">{point.label}</dt>
                  <dd className="font-display text-2xl font-extrabold tabular-nums text-foreground">
                    {point.value}
                  </dd>
                  <dd className="text-sm text-muted">{point.label}</dd>
                </div>
              ))}
            </dl>

            <p className="mt-6 flex items-center gap-2 text-xs text-muted">
              <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden />
              Donor contact details stay private until a donor accepts a request.
            </p>
          </div>

          <HeroArt />
        </div>
      </section>

      {/* ─── Featured requests ────────────────────────────────────────────── */}
      <section className="page-container py-16 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            eyebrow="Urgent needs"
            title="Featured donation requests"
            description="People near you who need blood right now. Open a request to see the full details and donate."
          />
          <Link
            href="/donation-requests"
            className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-3 py-2 text-sm font-semibold text-brand-bright transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:self-auto"
          >
            View all requests
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-8">
          <FeaturedRequests />
        </div>
      </section>

      {/* ─── How it works ─────────────────────────────────────────────────── */}
      <section className="border-y border-border bg-surface/40">
        <div className="page-container py-16 lg:py-20">
          <SectionHeading
            align="center"
            eyebrow="How it works"
            title="Three steps to save a life"
            description="LifeDrop keeps the process simple — for donors and for the families who need them."
          />
          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step) => (
              <li
                key={step.number}
                className="relative rounded-3xl border border-border bg-surface p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-full border-2 border-brand/40 bg-brand-soft font-display text-sm font-extrabold tabular-nums text-brand-bright">
                    {step.number}
                  </span>
                  <step.icon className="size-5 text-muted" aria-hidden />
                </div>
                <h3 className="mt-5 font-display text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ─── Blood compatibility ──────────────────────────────────────────── */}
      <section className="page-container py-16 lg:py-20">
        <SectionHeading
          eyebrow="Know your type"
          title="Blood group compatibility"
          description="Who can donate to whom for whole blood. O− is the universal donor; AB+ can receive from everyone."
        />
        <div className="mt-8">
          <BloodCompatibility />
        </div>
      </section>

      {/* ─── Contact ──────────────────────────────────────────────────────── */}
      <section id="contact" className="scroll-mt-20 border-t border-border bg-surface/40">
        <div className="page-container py-16 lg:py-20">
          <ContactSection />
        </div>
      </section>

      {/* ─── CTA band ─────────────────────────────────────────────────────── */}
      <section className="page-container pb-16 pt-4 lg:pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand via-brand to-brand-bright px-6 py-12 sm:px-12 sm:py-14">
          <div
            aria-hidden
            className="bg-dot-grid pointer-events-none absolute inset-0 opacity-20"
          />
          <div className="relative flex flex-col items-start gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                Someone near you needs blood right now.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                Registration takes less than a minute. One message from us could be the one
                that saves a life.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
              <Link
                href="/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-background px-6 text-sm font-semibold text-foreground transition-colors hover:bg-surface-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <UserPlus className="size-4" aria-hidden />
                Join as a donor
              </Link>
              <Link
                href="/search"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/60 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Search className="size-4" aria-hidden />
                Search Donors
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
