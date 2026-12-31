"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Trash2,
  X,
} from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";
import { StatusChip } from "@/components/ui/chips";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { SkeletonBlock } from "@/components/ui/states";
import { apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest, RequestPerson, User } from "@/lib/types";

export interface RequestTableProps {
  requests: DonationRequest[];
  /** Show who posted each request (staff view). */
  showRequester?: boolean;
  onUpdated: (request: DonationRequest) => void;
  onDeleted: (id: string) => void;
}

type RowAction = "done" | "cancel" | "delete";

interface PendingState {
  id: string;
  action: RowAction;
}

interface ConfirmState {
  request: DonationRequest;
  action: "cancel" | "delete";
}

function permissionsFor(user: User, request: DonationRequest) {
  const isOwner = user.id === request.requester.id;
  const isAdmin = user.role === "admin";
  const isVolunteer = user.role === "volunteer";
  const inProgress = request.status === "inprogress";
  return {
    canEdit: isOwner || isAdmin,
    canDelete: isOwner || isAdmin,
    canMarkDone: inProgress && (isOwner || isAdmin || isVolunteer),
    canCancel:
      (inProgress && (isOwner || isAdmin || isVolunteer)) ||
      (isAdmin && request.status === "pending"),
  };
}

const ACTION_BUTTON =
  "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-border bg-background text-foreground transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-45";

function DonorInfo({ donor }: { donor: RequestPerson | null }) {
  if (!donor) {
    return <span className="text-muted">—</span>;
  }
  return (
    <div className="min-w-0">
      <p className="truncate font-medium text-foreground">{donor.name}</p>
      {donor.email ? (
        <p className="truncate text-xs text-muted">{donor.email}</p>
      ) : null}
    </div>
  );
}

interface RowActionsProps {
  request: DonationRequest;
  user: User;
  pending: PendingState | null;
  onDone: (request: DonationRequest) => void;
  onCancel: (request: DonationRequest) => void;
  onDelete: (request: DonationRequest) => void;
}

function RowActions({
  request,
  user,
  pending,
  onDone,
  onCancel,
  onDelete,
}: RowActionsProps) {
  const perms = permissionsFor(user, request);
  const busy = pending !== null;
  const isBusy = (action: RowAction) =>
    pending !== null && pending.id === request.id && pending.action === action;
  const name = request.recipientName;

  return (
    <>
      {perms.canMarkDone ? (
        <button
          type="button"
          aria-label={`Mark ${name}'s request as done`}
          title="Mark as done"
          disabled={busy}
          onClick={() => onDone(request)}
          className={`${ACTION_BUTTON} hover:border-success/50 hover:bg-success-soft hover:text-success`}
        >
          {isBusy("done") ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Check className="size-4" aria-hidden />
          )}
        </button>
      ) : null}
      {perms.canCancel ? (
        <button
          type="button"
          aria-label={`Cancel ${name}'s request`}
          title="Cancel request"
          disabled={busy}
          onClick={() => onCancel(request)}
          className={`${ACTION_BUTTON} hover:border-warning/50 hover:bg-warning-soft hover:text-warning`}
        >
          <X className="size-4" aria-hidden />
        </button>
      ) : null}
      {perms.canEdit ? (
        <Link
          href={`/dashboard/edit-donation-request/${request.id}`}
          aria-label={`Edit ${name}'s request`}
          title="Edit request"
          className={`${ACTION_BUTTON} hover:border-brand/60 hover:bg-brand-soft hover:text-brand-soft-foreground ${busy ? "pointer-events-none opacity-45" : ""}`}
        >
          <Pencil className="size-4" aria-hidden />
        </Link>
      ) : null}
      {perms.canDelete ? (
        <button
          type="button"
          aria-label={`Delete ${name}'s request`}
          title="Delete request"
          disabled={busy}
          onClick={() => onDelete(request)}
          className={`${ACTION_BUTTON} hover:border-danger/50 hover:bg-danger-soft hover:text-danger`}
        >
          {isBusy("delete") ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <Trash2 className="size-4" aria-hidden />
          )}
        </button>
      ) : null}
      <Link
        href={`/donation-requests/${request.id}`}
        aria-label={`View ${name}'s request`}
        title="View request"
        className={`${ACTION_BUTTON} hover:bg-surface-secondary`}
      >
        <Eye className="size-4" aria-hidden />
      </Link>
    </>
  );
}

export function RequestTable({
  requests,
  showRequester = false,
  onUpdated,
  onDeleted,
}: RequestTableProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [pending, setPending] = useState<PendingState | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState | null>(null);

  if (!user) return null;

  async function markStatus(request: DonationRequest, status: "done" | "canceled") {
    setPending({ id: request.id, action: status === "done" ? "done" : "cancel" });
    try {
      const updated = await apiFetch<DonationRequest>(
        `/requests/${request.id}/status`,
        { method: "PATCH", body: { status } },
      );
      onUpdated(updated);
      setConfirm(null);
      toast({
        title: status === "done" ? "Request marked as done" : "Request canceled",
        description:
          status === "done"
            ? `${request.recipientName}'s request is now complete.`
            : `${request.recipientName}'s request has been canceled.`,
        variant: status === "done" ? "success" : "info",
      });
    } catch (err) {
      toast({
        title: "Could not update the request",
        description: errorMessage(err, "Please try again in a moment."),
        variant: "error",
      });
    } finally {
      setPending(null);
    }
  }

  async function handleDelete(request: DonationRequest) {
    setPending({ id: request.id, action: "delete" });
    try {
      await apiFetch<{ id: string; deleted: boolean }>(`/requests/${request.id}`, {
        method: "DELETE",
      });
      setConfirm(null);
      onDeleted(request.id);
      toast({
        title: "Request deleted",
        description: `${request.recipientName}'s request was removed.`,
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Could not delete the request",
        description: errorMessage(err, "Please try again in a moment."),
        variant: "error",
      });
    } finally {
      setPending(null);
    }
  }

  const handleDone = (request: DonationRequest) => void markStatus(request, "done");
  const handleCancel = (request: DonationRequest) =>
    setConfirm({ request, action: "cancel" });
  const handleDeleteClick = (request: DonationRequest) =>
    setConfirm({ request, action: "delete" });

  const confirmIsDelete = confirm?.action === "delete";

  return (
    <>
      {/* ─── Desktop / tablet table ─── */}
      <div
        role="region"
        aria-label="Donation requests table"
        tabIndex={0}
        className="hidden overflow-x-auto rounded-2xl border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:block"
      >
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead>
            <tr className="bg-surface-secondary/70 text-xs tracking-wider text-muted uppercase">
              <th scope="col" className="px-4 py-3 font-medium">Recipient</th>
              <th scope="col" className="px-4 py-3 font-medium">Location</th>
              <th scope="col" className="px-4 py-3 font-medium">Blood</th>
              <th scope="col" className="px-4 py-3 font-medium">Date</th>
              <th scope="col" className="px-4 py-3 font-medium">Time</th>
              <th scope="col" className="px-4 py-3 font-medium">Status</th>
              <th scope="col" className="px-4 py-3 font-medium">Donor</th>
              <th scope="col" className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id} className="border-t border-border align-middle">
                <td className="max-w-[200px] px-4 py-3">
                  <p className="truncate font-semibold text-foreground">
                    {request.recipientName}
                  </p>
                  {showRequester ? (
                    <p className="mt-0.5 truncate text-xs text-muted">
                      by {request.requester.name}
                    </p>
                  ) : null}
                </td>
                <td className="max-w-[180px] px-4 py-3">
                  <p className="flex items-center gap-1.5 text-muted">
                    <MapPin className="size-3.5 shrink-0" aria-hidden />
                    <span className="truncate">
                      {request.recipientUpazila}, {request.recipientDistrict}
                    </span>
                  </p>
                </td>
                <td className="px-4 py-3">
                  <BloodGroupBadge group={request.bloodGroup} size="sm" />
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-foreground">
                  {formatDate(request.donationDate)}
                </td>
                <td className="px-4 py-3 whitespace-nowrap text-foreground">
                  {formatTime(request.donationTime)}
                </td>
                <td className="px-4 py-3">
                  <StatusChip status={request.status} />
                </td>
                <td className="max-w-[180px] px-4 py-3">
                  <DonorInfo donor={request.donor} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1.5">
                    <RowActions
                      request={request}
                      user={user}
                      pending={pending}
                      onDone={handleDone}
                      onCancel={handleCancel}
                      onDelete={handleDeleteClick}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ─── Mobile cards ─── */}
      <ul className="grid gap-3 md:hidden">
        {requests.map((request) => (
          <li
            key={request.id}
            className="rounded-2xl border border-border bg-surface p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-semibold text-foreground">
                  {request.recipientName}
                </p>
                {showRequester ? (
                  <p className="mt-0.5 truncate text-xs text-muted">
                    by {request.requester.name}
                  </p>
                ) : null}
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">
                    {request.recipientUpazila}, {request.recipientDistrict}
                  </span>
                </p>
              </div>
              <StatusChip status={request.status} />
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
              <div>
                <dt className="text-xs tracking-wider text-muted uppercase">Blood</dt>
                <dd className="mt-1">
                  <BloodGroupBadge group={request.bloodGroup} size="sm" />
                </dd>
              </div>
              <div>
                <dt className="text-xs tracking-wider text-muted uppercase">
                  Date &amp; time
                </dt>
                <dd className="mt-1 text-foreground">
                  {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs tracking-wider text-muted uppercase">Donor</dt>
                <dd className="mt-1">
                  <DonorInfo donor={request.donor} />
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-3">
              <RowActions
                request={request}
                user={user}
                pending={pending}
                onDone={handleDone}
                onCancel={handleCancel}
                onDelete={handleDeleteClick}
              />
            </div>
          </li>
        ))}
      </ul>

      <ConfirmDialog
        open={confirm !== null}
        onOpenChange={(open) => {
          if (!open && pending === null) setConfirm(null);
        }}
        title={confirmIsDelete ? "Delete this request?" : "Cancel this request?"}
        description={
          confirm
            ? confirmIsDelete
              ? `This permanently removes ${confirm.request.recipientName}'s blood donation request. This cannot be undone.`
              : `This marks ${confirm.request.recipientName}'s request as canceled. Donors will no longer be able to respond to it.`
            : ""
        }
        confirmLabel={confirmIsDelete ? "Delete request" : "Cancel request"}
        cancelLabel={confirmIsDelete ? "Keep request" : "Keep it active"}
        tone="danger"
        isPending={pending !== null}
        onConfirm={() => {
          if (!confirm) return;
          if (confirm.action === "delete") void handleDelete(confirm.request);
          else void markStatus(confirm.request, "canceled");
        }}
      />
    </>
  );
}

const SKELETON_GRID =
  "grid grid-cols-[1.2fr_1fr_0.5fr_0.8fr_0.6fr_0.8fr_0.9fr_auto] items-center gap-4";

export function RequestTableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <p className="mb-3 flex items-center gap-2 text-sm text-muted">
        <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden />
        <span>Loading donation requests…</span>
      </p>

      {/* Desktop / tablet */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
        <div className="overflow-x-auto">
          <div className="min-w-[860px]">
            <div className={`${SKELETON_GRID} bg-surface-secondary/70 px-4 py-3.5`}>
              {Array.from({ length: 8 }, (_, i) => (
                <SkeletonBlock
                  key={i}
                  className={`h-3 ${i === 2 ? "w-10" : i === 7 ? "ml-auto w-16" : "w-20"}`}
                />
              ))}
            </div>
            {Array.from({ length: rows }, (_, row) => (
              <div key={row} className={`${SKELETON_GRID} border-t border-border px-4 py-4`}>
                <div className="space-y-2">
                  <SkeletonBlock className="h-3.5 w-32" />
                  <SkeletonBlock className="h-3 w-24" />
                </div>
                <SkeletonBlock className="h-3.5 w-28" />
                <SkeletonBlock className="h-6 w-12 rounded-full" />
                <SkeletonBlock className="h-3.5 w-20" />
                <SkeletonBlock className="h-3.5 w-14" />
                <SkeletonBlock className="h-6 w-20 rounded-full" />
                <div className="space-y-2">
                  <SkeletonBlock className="h-3.5 w-24" />
                  <SkeletonBlock className="h-3 w-32" />
                </div>
                <div className="flex justify-end gap-1.5">
                  <SkeletonBlock className="size-8 rounded-lg" />
                  <SkeletonBlock className="size-8 rounded-lg" />
                  <SkeletonBlock className="size-8 rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Mobile cards */}
      <ul className="grid gap-3 md:hidden">
        {Array.from({ length: Math.min(rows, 3) }, (_, i) => (
          <li key={i} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <SkeletonBlock className="h-4 w-32" />
                <SkeletonBlock className="h-3 w-40" />
              </div>
              <SkeletonBlock className="h-6 w-20 rounded-full" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <SkeletonBlock className="h-8 w-full rounded-lg" />
              <SkeletonBlock className="h-8 w-full rounded-lg" />
            </div>
            <div className="mt-4 flex gap-1.5 border-t border-border pt-3">
              <SkeletonBlock className="size-9 rounded-xl" />
              <SkeletonBlock className="size-9 rounded-xl" />
              <SkeletonBlock className="size-9 rounded-xl" />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
