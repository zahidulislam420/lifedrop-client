"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Clock,
  Droplets,
  Hospital,
  MapPin,
} from "lucide-react";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";
import { StatusChip } from "@/components/ui/chips";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { EmptyState, ErrorState, SkeletonBlock } from "@/components/ui/states";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate, formatTime } from "@/lib/format";
import type { Paginated, PublicRequest } from "@/lib/types";

const PAGE_SIZE = 9;

function RequestCardSkeleton() {
  return (
    <div className="rounded-2xl border border-border/70 bg-surface p-5">
      <div className="flex items-start gap-4">
        <SkeletonBlock className="size-14 rounded-2xl" />
        <div className="flex-1 space-y-2">
          <SkeletonBlock className="h-5 w-2/3" />
          <SkeletonBlock className="h-4 w-1/2" />
        </div>
      </div>
      <div className="mt-5 space-y-2">
        <SkeletonBlock className="h-4 w-full" />
        <SkeletonBlock className="h-4 w-3/4" />
      </div>
      <div className="mt-5 flex items-center justify-between">
        <SkeletonBlock className="h-6 w-20 rounded-full" />
        <SkeletonBlock className="h-9 w-24 rounded-full" />
      </div>
    </div>
  );
}

export function PublicRequestBrowser() {
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<Paginated<PublicRequest> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    apiFetch<Paginated<PublicRequest>>("/requests", {
      query: { page, limit: PAGE_SIZE },
      signal: controller.signal,
    })
      .then((result) => {
        if (!active) return;
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        setError(errorMessage(err, "We couldn't load the donation requests. Please try again."));
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [page, reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const goToPage = useCallback((next: number) => {
    setLoading(true);
    setError(null);
    setPage(next);
  }, []);

  if (loading) {
    return (
      <div role="status" aria-live="polite" aria-label="Loading donation requests">
        <span className="sr-only">Loading donation requests…</span>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <RequestCardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Could not load donation requests"
        message={error}
        onRetry={retry}
        className="border-danger/30 bg-danger-soft/40"
      />
    );
  }

  if (!data || data.items.length === 0) {
    return (
      <EmptyState
        icon={<Droplets aria-hidden="true" className="size-5" />}
        title="No pending requests right now"
        description="When someone needs blood, their request will appear here. You can join as a donor so we can reach you when it matters."
        action={
          <Link
            href="/register"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Join as a donor
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <p className="mb-6 text-sm text-muted" aria-live="polite">
        {data.total} pending {data.total === 1 ? "request" : "requests"} found
      </p>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.items.map((request) => (
          <li key={request.id}>
            <article className="flex h-full flex-col rounded-2xl border border-border/70 bg-surface p-5 transition-colors hover:border-brand/40">
              <div className="flex items-start gap-4">
                <BloodGroupBadge group={request.bloodGroup} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="truncate font-display text-lg font-bold text-foreground">
                    {request.recipientName}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                    <MapPin aria-hidden="true" className="size-4 shrink-0" />
                    <span className="truncate">
                      {request.recipientUpazila}, {request.recipientDistrict}
                    </span>
                  </p>
                </div>
              </div>

              <dl className="mt-5 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted">
                  <Hospital aria-hidden="true" className="size-4 shrink-0" />
                  <dt className="sr-only">Hospital</dt>
                  <dd className="truncate text-foreground">{request.hospitalName}</dd>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
                  <div className="flex items-center gap-2">
                    <CalendarDays aria-hidden="true" className="size-4 shrink-0" />
                    <dt className="sr-only">Donation date</dt>
                    <dd>{formatDate(request.donationDate)}</dd>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock aria-hidden="true" className="size-4 shrink-0" />
                    <dt className="sr-only">Donation time</dt>
                    <dd>{formatTime(request.donationTime)}</dd>
                  </div>
                </div>
              </dl>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                <StatusChip status={request.status} />
                <Link
                  href={`/donation-requests/${request.id}`}
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                  aria-label={`View request for ${request.recipientName}`}
                >
                  View
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <PaginationBar
        page={data.page}
        totalPages={data.totalPages}
        total={data.total}
        onPageChange={goToPage}
        className="mt-10 justify-center"
      />
    </div>
  );
}
