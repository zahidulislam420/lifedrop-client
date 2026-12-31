"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Droplets, PlusCircle } from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState, ErrorState } from "@/components/ui/states";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { RequestTable, RequestTableSkeleton } from "@/components/dashboard/request-table";
import { apiFetch, errorMessage } from "@/lib/api";
import {
  REQUEST_STATUSES,
  REQUEST_STATUS_LABELS,
  type RequestStatus,
} from "@/lib/constants";
import type { DonationRequest, Paginated } from "@/lib/types";

const PAGE_SIZE = 8;
type StatusFilter = "all" | RequestStatus;
type FilterOption = { value: StatusFilter; label: string };

const FILTER_OPTIONS: FilterOption[] = [
  { value: "all", label: "All" },
  ...REQUEST_STATUSES.map((status) => ({
    value: status,
    label: REQUEST_STATUS_LABELS[status],
  })),
];

export function MyRequests() {
  const [status, setStatus] = useState<StatusFilter>("all");
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<Paginated<DonationRequest> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Tracks the latest request so an earlier in-flight response can't overwrite a newer one.
  const requestSeq = useRef(0);

  useEffect(() => {
    const controller = new AbortController();
    const seq = requestSeq.current + 1;
    requestSeq.current = seq;

    apiFetch<Paginated<DonationRequest>>("/requests/mine", {
      query: {
        page,
        limit: PAGE_SIZE,
        status: status === "all" ? undefined : status,
      },
      signal: controller.signal,
    })
      .then((result) => {
        if (controller.signal.aborted || requestSeq.current !== seq) return;
        if (result.items.length === 0 && result.totalPages > 0 && page > result.totalPages) {
          setPage(result.totalPages);
          return;
        }
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || requestSeq.current !== seq) return;
        setError(errorMessage(err, "Could not load your requests. Please try again."));
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, status, reloadKey]);

  const loadLatest = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const changeStatus = (next: StatusFilter) => {
    if (next === status) return;
    setStatus(next);
    setPage(1);
    setLoading(true);
    setError(null);
  };

  const goToPage = (next: number) => {
    if (next === page) return;
    setLoading(true);
    setError(null);
    setPage(next);
  };

  const handleUpdated = (updated: DonationRequest) => {
    setData((current) =>
      current
        ? {
            ...current,
            items: current.items.map((item) => (item.id === updated.id ? updated : item)),
          }
        : current,
    );
    // When a status filter is active, a row that no longer matches should drop out of the list.
    if (status !== "all" && updated.status !== status) {
      setLoading(true);
      setError(null);
      setReloadKey((key) => key + 1);
    }
  };

  const handleDeleted = () => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  };

  const activeLabel =
    status === "all" ? "All" : REQUEST_STATUS_LABELS[status];

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="My Donation Requests"
        description="Every blood donation request you have posted, from pending to completed. Donate, update, or edit your requests here."
        actions={
          <Link
            href="/dashboard/create-donation-request"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <PlusCircle aria-hidden="true" className="size-4" />
            Create Request
          </Link>
        }
      />

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="group"
          aria-label="Filter requests by status"
          className="inline-flex flex-wrap gap-1 self-start rounded-2xl border border-border bg-surface p-1"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = option.value === status;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => changeStatus(option.value)}
                className={`inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                  active
                    ? "bg-brand-soft text-brand-soft-foreground"
                    : "text-muted hover:bg-surface-secondary hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {data && !loading && !error ? (
          <p className="text-sm text-muted" aria-live="polite">
            {data.total} {data.total === 1 ? "request" : "requests"}
            {status === "all" ? "" : ` · ${activeLabel}`}
          </p>
        ) : null}
      </div>

      <div className="mt-5">
        {loading ? (
          <RequestTableSkeleton rows={5} />
        ) : error ? (
          <ErrorState
            title="Could not load your requests"
            message={error}
            onRetry={loadLatest}
          />
        ) : !data || data.items.length === 0 ? (
          status === "all" ? (
            <EmptyState
              icon={<Droplets aria-hidden="true" className="size-5" />}
              title="No requests yet — be the first to post one."
              description="Create a blood donation request and donors near you will be able to see it and respond."
              action={
                <Link
                  href="/dashboard/create-donation-request"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <PlusCircle aria-hidden="true" className="size-4" />
                  Create Request
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={<Droplets aria-hidden="true" className="size-5" />}
              title={`No ${activeLabel.toLowerCase()} requests`}
              description="None of your requests currently have this status. Try another filter to see the rest."
              action={
                <button
                  type="button"
                  onClick={() => changeStatus("all")}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  Show all requests
                </button>
              }
            />
          )
        ) : (
          <>
            <RequestTable
              requests={data.items}
              onUpdated={handleUpdated}
              onDeleted={handleDeleted}
            />
            <PaginationBar
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              onPageChange={goToPage}
              className="mt-6 justify-center"
            />
          </>
        )}
      </div>
    </div>
  );
}
