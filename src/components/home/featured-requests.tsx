"use client";

import { ArrowRight, CalendarDays, Clock, Droplets, Hospital, MapPin } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";
import { EmptyState, ErrorState, SkeletonBlock } from "@/components/ui/states";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import type { Paginated, PublicRequest } from "@/lib/types";

const FEATURED_LIMIT = 6;

export function FeaturedRequests() {
  const [items, setItems] = useState<PublicRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await apiFetch<Paginated<PublicRequest>>("/requests", {
          query: { limit: FEATURED_LIMIT, page: 1 },
          signal: controller.signal,
        });
        setItems(data.items);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(errorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [reloadKey]);

  const retry = useCallback(() => setReloadKey((key) => key + 1), []);

  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="rounded-2xl border border-border bg-surface p-5"
            aria-hidden
          >
            <div className="flex items-center gap-4">
              <SkeletonBlock className="size-12 rounded-2xl" />
              <div className="flex-1 space-y-2">
                <SkeletonBlock className="h-4 w-2/3" />
                <SkeletonBlock className="h-3 w-1/2" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <SkeletonBlock className="h-3 w-3/4" />
              <SkeletonBlock className="h-3 w-1/2" />
            </div>
          </div>
        ))}
        <span className="sr-only" role="status">
          Loading featured donation requests…
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load donation requests"
        message={error}
        onRetry={retry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Droplets aria-hidden className="size-5" />}
        title="No pending requests right now"
        description="That's good news. Check back soon, or join as a donor so you're ready when someone needs you."
        action={
          <Link
            href="/register"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Join as a donor
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        }
      />
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((request) => (
        <article
          key={request.id}
          className="group flex flex-col rounded-2xl border border-border bg-surface p-5 transition-colors hover:border-brand/45"
        >
          <div className="flex items-start gap-4">
            <BloodGroupBadge group={request.bloodGroup} size="lg" />
            <div className="min-w-0 flex-1">
              <h3 className="truncate font-display text-base font-bold text-foreground">
                {request.recipientName}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">
                  {request.recipientUpazila}, {request.recipientDistrict}
                </span>
              </p>
            </div>
          </div>

          <dl className="mt-5 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-muted">
              <Hospital className="size-3.5 shrink-0" aria-hidden />
              <dt className="sr-only">Hospital</dt>
              <dd className="truncate text-foreground">{request.hospitalName}</dd>
            </div>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
              <div className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">Donation date</dt>
                <dd>{formatDate(request.donationDate)}</dd>
              </div>
              <div className="flex items-center gap-1.5">
                <Clock className="size-3.5 shrink-0" aria-hidden />
                <dt className="sr-only">Donation time</dt>
                <dd>{formatTime(request.donationTime)}</dd>
              </div>
            </div>
          </dl>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-warning-soft px-2.5 py-1 text-xs font-medium text-warning-soft-foreground">
              <span className="size-1.5 rounded-full bg-warning" aria-hidden />
              Pending
            </span>
            <Link
              href={`/donation-requests/${request.id}`}
              className="inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-sm font-semibold text-brand-bright transition-colors hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              View details
              <ArrowRight
                className="size-4 transition-transform group-hover:translate-x-0.5"
                aria-hidden
              />
            </Link>
          </div>
        </article>
      ))}
    </div>
  );
}
