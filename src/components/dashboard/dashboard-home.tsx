"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Droplet,
  HeartHandshake,
  PlusCircle,
  Search,
  Users,
  type LucideIcon,
} from "lucide-react";
import { RequestTable, RequestTableSkeleton } from "@/components/dashboard/request-table";
import { RequestsChart } from "@/components/dashboard/requests-chart";
import { StatCard } from "@/components/dashboard/stat-card";
import { PageHeader } from "@/components/ui/page-header";
import { ErrorState, SkeletonBlock } from "@/components/ui/states";
import { apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatCurrency, formatNumber } from "@/lib/format";
import type { DashboardStats, DonationRequest, Paginated, User } from "@/lib/types";

const PRIMARY_LINK_CLASS =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

const SECONDARY_LINK_CLASS =
  "inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus sm:self-auto";

interface QuickActionProps {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

function QuickAction({ href, icon: Icon, title, description }: QuickActionProps) {
  return (
    <Link
      href={href}
      className="group flex items-start gap-4 rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-soft-foreground transition-colors group-hover:bg-brand group-hover:text-accent-foreground"
      >
        <Icon className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 font-display text-base font-bold text-foreground">
          {title}
          <ArrowRight
            aria-hidden="true"
            className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
          />
        </span>
        <span className="mt-1 block text-sm leading-relaxed text-muted">{description}</span>
      </span>
    </Link>
  );
}

function DonorHome({ user }: { user: User }) {
  const [requests, setRequests] = useState<DonationRequest[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<Paginated<DonationRequest>>("/requests/mine", {
      query: { page: 1, limit: 3 },
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted) return;
        setRequests(result.items);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(err, "Could not load your recent requests. Please try again."));
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const handleUpdated = (updated: DonationRequest) => {
    setRequests((current) =>
      current ? current.map((item) => (item.id === updated.id ? updated : item)) : current,
    );
  };

  const handleDeleted = () => {
    // Pull the next most recent request into the list after a delete.
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  // The recent-requests block only appears once there is something to show.
  const showRecent = loading || error !== null || (requests !== null && requests.length > 0);

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${user.name}`}
        description="Track your blood donation requests, post a new one, or find donors near you."
      />

      <section aria-label="Quick actions" className="mt-6 grid gap-4 sm:grid-cols-2">
        <QuickAction
          href="/dashboard/create-donation-request"
          icon={PlusCircle}
          title="Create a request"
          description="Post a blood donation request for a patient who needs blood urgently."
        />
        <QuickAction
          href="/search"
          icon={Search}
          title="Search donors"
          description="Find registered donors by blood group, district and upazila."
        />
      </section>

      {showRecent ? (
        <section aria-labelledby="recent-requests-heading" className="mt-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2
                id="recent-requests-heading"
                className="font-display text-lg font-bold tracking-tight text-foreground"
              >
                Recent requests
              </h2>
              <p className="mt-1 text-sm text-muted">Your 3 most recent blood donation requests.</p>
            </div>
            <Link href="/dashboard/my-donation-requests" className={SECONDARY_LINK_CLASS}>
              View my all request
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>

          <div className="mt-4">
            {loading ? (
              <RequestTableSkeleton rows={3} />
            ) : error ? (
              <ErrorState
                title="Could not load your requests"
                message={error}
                onRetry={retry}
              />
            ) : requests ? (
              <RequestTable
                requests={requests}
                onUpdated={handleUpdated}
                onDeleted={handleDeleted}
              />
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}

function StaffHome({ user }: { user: User }) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    apiFetch<DashboardStats>("/stats/dashboard", { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setStats(result);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(err, "Could not load dashboard statistics. Please try again."));
        setLoading(false);
      });

    return () => controller.abort();
  }, [reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const isAdmin = user.role === "admin";

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={`Welcome back, ${user.name}`}
        description={
          isAdmin
            ? "Monitor users, funding and blood donation requests across LifeDrop."
            : "Monitor funding and blood donation requests across LifeDrop."
        }
        actions={
          <Link href="/dashboard/all-blood-donation-request" className={PRIMARY_LINK_CLASS}>
            <ClipboardList aria-hidden="true" className="size-4" />
            All Blood Donation Requests
          </Link>
        }
      />

      {loading ? (
        <div role="status" aria-live="polite">
          <span className="sr-only">Loading dashboard statistics…</span>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <SkeletonBlock className="h-[7.5rem] rounded-2xl" />
            <SkeletonBlock className="h-[7.5rem] rounded-2xl" />
            <SkeletonBlock className="h-[7.5rem] rounded-2xl" />
          </div>
          <SkeletonBlock className="mt-6 h-[22rem] rounded-2xl" />
        </div>
      ) : error ? (
        <ErrorState
          className="mt-6"
          title="Could not load dashboard statistics"
          message={error}
          onRetry={retry}
        />
      ) : stats ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard
              label="Total users"
              value={formatNumber(stats.totalUsers)}
              hint={`${formatNumber(stats.totalDonors)} ${stats.totalDonors === 1 ? "donor" : "donors"}`}
              icon={Users}
            />
            <StatCard
              label="Total funding"
              value={formatCurrency(stats.totalFunding, stats.currency, {
                compact: stats.totalFunding >= 10000,
              })}
              hint="Completed contributions"
              icon={HeartHandshake}
            />
            <StatCard
              label="Total blood donation requests"
              value={formatNumber(stats.totalRequests)}
              hint={`${formatNumber(stats.requestsByStatus.pending)} pending · ${formatNumber(stats.requestsByStatus.inprogress)} in progress`}
              icon={Droplet}
            />
          </div>

          <RequestsChart chart={stats.chart} />
        </>
      ) : null}
    </div>
  );
}

export function DashboardHome() {
  const { user } = useAuth();

  // DashboardShell renders a loading shell (and redirects) until the user is known.
  if (!user) return null;

  return user.role === "donor" ? <DonorHome user={user} /> : <StaffHome user={user} />;
}
