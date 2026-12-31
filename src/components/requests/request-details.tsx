"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Droplet,
  HeartHandshake,
  Hospital,
  Mail,
  MapPin,
  MessageSquareText,
  Pencil,
  Phone,
  UserRound,
} from "lucide-react";
import { Button, Modal } from "@heroui/react";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";
import { StatusChip } from "@/components/ui/chips";
import { ErrorState, LoadingState, SkeletonBlock } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/user-avatar";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch, ApiError, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { REQUEST_STATUS_LABELS } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/lib/types";

function DetailRow({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-secondary text-muted">
        {icon}
      </span>
      <div className="min-w-0">
        <dt className="text-xs font-medium uppercase tracking-wider text-muted">{label}</dt>
        <dd className="mt-0.5 break-words text-sm text-foreground">{children}</dd>
      </div>
    </div>
  );
}

export function RequestDetails() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [donateOpen, setDonateOpen] = useState(false);
  const [donating, setDonating] = useState(false);

  // Redirect unauthenticated visitors once auth has resolved.
  useEffect(() => {
    if (!authLoading && !user) {
      const next = encodeURIComponent(pathname || `/donation-requests/${id}`);
      router.replace(`/login?next=${next}`);
    }
  }, [authLoading, user, pathname, id, router]);

  // Fetch the full request only after we know someone is signed in.
  useEffect(() => {
    if (authLoading || !user || !id) return;
    const controller = new AbortController();
    let active = true;

    apiFetch<DonationRequest>(`/requests/${id}`, { signal: controller.signal })
      .then((result) => {
        if (!active) return;
        setRequest(result);
        setNotFound(false);
        setError(null);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (!active || controller.signal.aborted) return;
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setNotFound(true);
        } else {
          setError(errorMessage(err, "We couldn't load this request. Please try again."));
        }
        setLoading(false);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [authLoading, user, id, reloadKey]);

  const retry = useCallback(() => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    setReloadKey((key) => key + 1);
  }, []);

  const handleDonate = useCallback(async () => {
    if (!request) return;
    setDonating(true);
    try {
      const updated = await apiFetch<DonationRequest>(`/requests/${request.id}/donate`, {
        method: "POST",
      });
      setRequest(updated);
      setDonateOpen(false);
      toast({
        title: "Thank you for donating!",
        description: "The requester can now see your contact details. Please reach out soon.",
        variant: "success",
      });
    } catch (err) {
      toast({
        title: "Could not donate to this request",
        description: errorMessage(err, "Please try again in a moment."),
        variant: "error",
      });
    } finally {
      setDonating(false);
    }
  }, [request, toast]);

  // Auth still resolving or redirecting: show a calm shell.
  if (authLoading || !user) {
    return (
      <div className="page-container py-10 sm:py-14">
        <LoadingState label="Checking your session…" />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="page-container py-10 sm:py-14">
        <SkeletonBlock className="h-4 w-28" />
        <div className="mt-6 rounded-2xl border border-border/70 bg-surface p-6">
          <div className="flex items-start gap-4">
            <SkeletonBlock className="size-20 rounded-3xl" />
            <div className="flex-1 space-y-3">
              <SkeletonBlock className="h-7 w-1/2" />
              <SkeletonBlock className="h-4 w-1/3" />
            </div>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 6 }, (_, i) => (
              <SkeletonBlock key={i} className="h-12 w-full" />
            ))}
          </div>
        </div>
        <span className="sr-only" role="status">
          Loading request details…
        </span>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="page-container py-10 sm:py-14">
        <Link
          href="/donation-requests"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          All donation requests
        </Link>
        <div className="mt-8 rounded-2xl border border-dashed border-border bg-surface/60 px-6 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-secondary text-muted">
            <Droplet aria-hidden="true" className="size-5" />
          </span>
          <h1 className="mt-4 font-display text-xl font-bold text-foreground">
            Request not found
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
            This donation request may have been removed, or the link is incorrect.
          </p>
          <Link
            href="/donation-requests"
            className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Browse donation requests
          </Link>
        </div>
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="page-container py-10 sm:py-14">
        <ErrorState
          title="Could not load this request"
          message={error ?? "Something went wrong. Please try again."}
          onRetry={retry}
        />
      </div>
    );
  }

  const isOwner = user.id === request.requester.id;
  const canDonate = request.status === "pending" && !isOwner;
  const showDonor = request.donor && (request.status === "inprogress" || request.status === "done");

  return (
    <div className="page-container py-10 sm:py-14">
      <Link
        href="/donation-requests"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition-colors hover:text-foreground"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        All donation requests
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* ─── Request details ─── */}
        <article className="rounded-2xl border border-border/70 bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <BloodGroupBadge group={request.bloodGroup} size="xl" />
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
                  Needs blood
                </p>
                <h1 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                  {request.recipientName}
                </h1>
                <p className="mt-1.5 flex items-center gap-1.5 text-sm text-muted">
                  <MapPin aria-hidden="true" className="size-4 shrink-0" />
                  {request.recipientUpazila}, {request.recipientDistrict}
                </p>
              </div>
            </div>
            <StatusChip status={request.status} size="md" />
          </div>

          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            <DetailRow icon={<Droplet aria-hidden="true" className="size-4" />} label="Blood group">
              <span className="font-semibold tabular-nums">{request.bloodGroup}</span>
            </DetailRow>
            <DetailRow icon={<Hospital aria-hidden="true" className="size-4" />} label="Hospital">
              {request.hospitalName}
            </DetailRow>
            <DetailRow icon={<CalendarDays aria-hidden="true" className="size-4" />} label="Donation date">
              {formatDate(request.donationDate)}
            </DetailRow>
            <DetailRow icon={<Clock aria-hidden="true" className="size-4" />} label="Donation time">
              {formatTime(request.donationTime)}
            </DetailRow>
            <div className="sm:col-span-2">
              <DetailRow icon={<MapPin aria-hidden="true" className="size-4" />} label="Full address">
                {request.fullAddress}
              </DetailRow>
            </div>
            {request.requestMessage ? (
              <div className="sm:col-span-2">
                <DetailRow
                  icon={<MessageSquareText aria-hidden="true" className="size-4" />}
                  label="Message from the requester"
                >
                  <span className="whitespace-pre-line leading-relaxed">
                    {request.requestMessage}
                  </span>
                </DetailRow>
              </div>
            ) : null}
          </dl>

          <div className="mt-8 flex flex-col gap-3 border-t border-border/70 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <UserAvatar src={request.requester.avatar} name={request.requester.name} size="sm" />
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-muted">Requested by</p>
                <p className="truncate text-sm font-medium text-foreground">
                  {request.requester.name}
                </p>
              </div>
            </div>
            <p className="text-xs text-muted">
              Posted {formatDate(request.createdAt)}
            </p>
          </div>
        </article>

        {/* ─── Action panel ─── */}
        <aside className="space-y-4">
          {canDonate ? (
            <section className="rounded-2xl border border-brand/30 bg-brand-soft/60 p-6">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-accent-foreground">
                <HeartHandshake aria-hidden="true" className="size-5" />
              </span>
              <h2 className="mt-4 font-display text-lg font-bold text-foreground">
                Can you donate {request.bloodGroup} blood?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Accepting this request marks it <strong className="text-foreground">in progress</strong>{" "}
                and shares your name and email with the requester so they can contact you.
              </p>
              <Button
                variant="primary"
                className="mt-5 w-full"
                onPress={() => setDonateOpen(true)}
              >
                <HeartHandshake aria-hidden="true" className="size-4" />
                Donate
              </Button>
            </section>
          ) : null}

          {isOwner ? (
            <section className="rounded-2xl border border-border/70 bg-surface p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                This is your request
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Manage it from your dashboard, or update the details if anything changed.
              </p>
              <div className="mt-5 flex flex-col gap-2">
                <Link
                  href={`/dashboard/edit-donation-request/${request.id}`}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-4 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  <Pencil aria-hidden="true" className="size-4" />
                  Edit request
                </Link>
                <Link
                  href="/dashboard/my-donation-requests"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  My donation requests
                </Link>
              </div>
            </section>
          ) : null}

          {request.status !== "pending" && !showDonor ? (
            <section className="rounded-2xl border border-border/70 bg-surface p-6">
              <h2 className="font-display text-lg font-bold text-foreground">
                This request is {REQUEST_STATUS_LABELS[request.status].toLowerCase()}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {request.status === "canceled"
                  ? "The requester no longer needs blood for this request."
                  : "This request is no longer accepting new donors."}
              </p>
            </section>
          ) : null}

          {showDonor && request.donor ? (
            <section className="rounded-2xl border border-success/30 bg-surface p-6">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-success">
                <HeartHandshake aria-hidden="true" className="size-4" />
                {request.status === "done" ? "Donation completed" : "Donor found"}
              </p>
              <div className="mt-4 flex items-center gap-3">
                <UserAvatar name={request.donor.name} size="md" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {request.donor.name}
                  </p>
                  <p className="text-xs text-muted">Donor</p>
                </div>
              </div>
              {request.donor.email ? (
                <a
                  href={`mailto:${request.donor.email}`}
                  className="mt-4 inline-flex items-center gap-2 text-sm text-foreground transition-colors hover:text-brand"
                >
                  <Mail aria-hidden="true" className="size-4 text-muted" />
                  {request.donor.email}
                </a>
              ) : null}
              <p className="mt-4 text-xs leading-relaxed text-muted">
                Please contact the hospital to confirm the donation timing before you travel.
              </p>
            </section>
          ) : null}

          <section className="rounded-2xl border border-border/70 bg-surface p-6">
            <h2 className="font-display text-base font-bold text-foreground">Need help?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Call our helpline if you have questions about donating or this request.
            </p>
            <a
              href="tel:+8801700000000"
              className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-brand"
            >
              <Phone aria-hidden="true" className="size-4 text-muted" />
              +880 1700-000000
            </a>
            <p className="mt-4 flex items-center gap-2 text-xs text-muted">
              <UserRound aria-hidden="true" className="size-3.5" />
              Only donate if you meet the eligibility guidelines and feel healthy.
            </p>
          </section>
        </aside>
      </div>

      {/* ─── Donate confirmation modal ─── */}
      <Modal.Backdrop isOpen={donateOpen} onOpenChange={setDonateOpen}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[440px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon className="bg-brand-soft text-brand-soft-foreground">
                <HeartHandshake aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <Modal.Heading>Confirm your donation</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <p className="text-sm leading-relaxed text-muted">
                You are offering to donate{" "}
                <strong className="text-foreground">{request.bloodGroup}</strong> blood to{" "}
                <strong className="text-foreground">{request.recipientName}</strong> at{" "}
                {request.hospitalName}. The requester will see the details below.
              </p>
              <dl className="mt-4 space-y-3 rounded-2xl border border-border/70 bg-surface-secondary/60 p-4">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                    Donor name
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{user.name}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                    Donor email
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">{user.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wider text-muted">
                    Donation date &amp; time
                  </dt>
                  <dd className="mt-0.5 text-sm font-medium text-foreground">
                    {formatDate(request.donationDate)} · {formatTime(request.donationTime)}
                  </dd>
                </div>
              </dl>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="tertiary"
                isDisabled={donating}
                onPress={() => setDonateOpen(false)}
              >
                Cancel
              </Button>
              <Button variant="primary" isPending={donating} onPress={handleDonate}>
                {donating ? "Confirming…" : "Confirm donation"}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}
