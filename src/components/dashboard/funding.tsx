"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Button, Modal } from "@heroui/react";
import {
  CalendarDays,
  HeartHandshake,
  Loader2,
  ReceiptText,
} from "lucide-react";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState, ErrorState, LoadingState, SkeletonBlock } from "@/components/ui/states";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { UserAvatar } from "@/components/ui/user-avatar";
import { StatCard } from "@/components/dashboard/stat-card";
import { NumberFormField } from "@/components/forms/number-form-field";
import { useToast } from "@/components/providers/toast-provider";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatCurrency, formatDate, formatNumber } from "@/lib/format";
import { fundingSchema, type FundingValues } from "@/lib/validators";
import type { Funding as FundingEntry, FundingCheckoutResponse, FundingList } from "@/lib/types";

const PAGE_SIZE = 8;
const PRESET_AMOUNTS = [100, 500, 1000, 5000] as const;
const DEFAULT_AMOUNT = 500;
const MIN_AMOUNT = 50;
const MAX_AMOUNT = 500000;

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  demo: "Demo payment",
  stripe: "Card via Stripe",
};

function methodLabel(method: string): string {
  if (!method) return "Contribution";
  return PAYMENT_METHOD_LABELS[method.toLowerCase()] ?? method;
}

function FundingHistorySkeleton() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <p className="mb-3 flex items-center gap-2 text-sm text-muted">
        <Loader2 className="size-4 shrink-0 animate-spin text-brand" aria-hidden />
        <span>Loading funding history…</span>
      </p>
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-surface md:block">
        <div className="flex items-center gap-4 bg-surface-secondary/70 px-4 py-3.5">
          <SkeletonBlock className="h-3 w-24" />
          <SkeletonBlock className="ml-auto h-3 w-16" />
          <SkeletonBlock className="h-3 w-20" />
        </div>
        {Array.from({ length: 5 }).map((_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-border px-4 py-4"
          >
            <SkeletonBlock className="size-8 shrink-0 rounded-full" />
            <SkeletonBlock className="h-3.5 w-36" />
            <SkeletonBlock className="ml-auto h-3.5 w-16" />
            <SkeletonBlock className="h-3.5 w-24" />
          </div>
        ))}
      </div>
      <ul className="grid gap-3 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <li key={index} className="rounded-2xl border border-border bg-surface p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <SkeletonBlock className="size-8 rounded-full" />
                <SkeletonBlock className="h-3.5 w-28" />
              </div>
              <SkeletonBlock className="h-3.5 w-16" />
            </div>
            <SkeletonBlock className="mt-4 h-3 w-24" />
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Funding() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const sessionId = searchParams.get("session_id");
  const canceled = searchParams.get("canceled") === "1";

  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<FundingList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Tracks the latest request so an earlier in-flight response can't overwrite a newer one.
  const requestSeq = useRef(0);

  const [fundOpen, setFundOpen] = useState(false);
  const [verifying, setVerifying] = useState(() => Boolean(sessionId));
  const canceledHandled = useRef(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { isSubmitting },
  } = useForm<FundingValues>({
    resolver: zodResolver(fundingSchema),
    defaultValues: { amount: DEFAULT_AMOUNT },
  });

  const amount = useWatch({ control, name: "amount" });
  const currency = data?.currency ?? "bdt";

  // ─── Load funding history ───
  useEffect(() => {
    const controller = new AbortController();
    const seq = requestSeq.current + 1;
    requestSeq.current = seq;

    apiFetch<FundingList>("/fundings", {
      query: { page, limit: PAGE_SIZE },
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
        setError(errorMessage(err, "Could not load the funding history. Please try again."));
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, reloadKey]);

  // ─── Return from Stripe Checkout: verify the session once ───
  useEffect(() => {
    if (!sessionId) return;
    let active = true;

    apiFetch<FundingEntry>("/fundings/verify", {
      method: "POST",
      body: { sessionId },
    })
      .then((funding) => {
        if (!active) return;
        setVerifying(false);
        toast({
          title: "Thank you for your contribution",
          description: `${formatCurrency(funding.amount, funding.currency)} was added to the funding history.`,
          variant: "success",
        });
        setPage(1);
        setLoading(true);
        setError(null);
        setReloadKey((key) => key + 1);
        router.replace("/dashboard/funding");
      })
      .catch((err: unknown) => {
        if (!active) return;
        setVerifying(false);
        toast({
          title: "Could not confirm your payment",
          description: errorMessage(
            err,
            "If you were charged, the contribution will appear in the history shortly.",
          ),
          variant: "error",
        });
        router.replace("/dashboard/funding");
      });

    return () => {
      active = false;
    };
  }, [sessionId, router, toast]);

  // ─── Return from Stripe Checkout after canceling ───
  useEffect(() => {
    if (!canceled || canceledHandled.current) return;
    canceledHandled.current = true;
    toast({
      title: "Payment canceled",
      description: "No charge was made. You can give funds whenever you are ready.",
      variant: "info",
    });
    router.replace("/dashboard/funding");
  }, [canceled, router, toast]);

  const loadLatest = useCallback(() => {
    setLoading(true);
    setError(null);
    setReloadKey((key) => key + 1);
  }, []);

  const goToPage = (next: number) => {
    if (next === page) return;
    setLoading(true);
    setError(null);
    setPage(next);
  };

  const openFundModal = () => {
    reset({ amount: DEFAULT_AMOUNT });
    setFundOpen(true);
  };

  const selectPreset = (preset: number) => {
    setValue("amount", preset, { shouldValidate: true, shouldDirty: true });
  };

  const submitFunding = handleSubmit(async (values) => {
    try {
      const result = await apiFetch<FundingCheckoutResponse>("/fundings/checkout", {
        method: "POST",
        body: { amount: values.amount },
      });

      if (result.mode === "stripe") {
        if (!result.url) {
          throw new Error("The checkout link was not returned. Please try again.");
        }
        window.location.assign(result.url);
        return;
      }

      const created = result.funding;
      setFundOpen(false);
      reset({ amount: DEFAULT_AMOUNT });
      toast({
        title: "Thank you for your contribution",
        description: created
          ? `${formatCurrency(created.amount, created.currency)} was added to the funding history.`
          : "Your contribution was added to the funding history.",
        variant: "success",
      });
      setPage(1);
      setLoading(true);
      setError(null);
      setReloadKey((key) => key + 1);
    } catch (err) {
      toast({
        title: "Could not process your contribution",
        description: errorMessage(err, "Please try again in a moment."),
        variant: "error",
      });
    }
  });

  const activeAmount =
    typeof amount === "number" && Number.isFinite(amount) ? amount : null;
  const giveLabel =
    activeAmount !== null && activeAmount >= MIN_AMOUNT && activeAmount <= MAX_AMOUNT
      ? `Give ${formatCurrency(activeAmount, currency)}`
      : "Give Fund";

  const giveButton = (
    <Button variant="primary" onPress={openFundModal}>
      <HeartHandshake aria-hidden="true" className="size-4" />
      Give Fund
    </Button>
  );

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Funding"
        description="Every contribution keeps LifeDrop running — blood donation requests, donor search and emergency support stay free for everyone thanks to people like you."
        actions={giveButton}
      />

      {verifying ? (
        <div className="mt-6">
          <LoadingState label="Confirming your payment…" />
        </div>
      ) : null}

      {error && !data ? null : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {loading && !data ? (
            <>
              <SkeletonBlock className="h-[132px] rounded-2xl" />
              <SkeletonBlock className="h-[132px] rounded-2xl" />
            </>
          ) : data ? (
            <>
              <StatCard
                label="Total funds raised"
                value={formatCurrency(data.totalAmount, data.currency)}
                hint="Completed contributions"
                icon={HeartHandshake}
              />
              <StatCard
                label="Contributions"
                value={formatNumber(data.total)}
                hint="Completed payments"
                icon={ReceiptText}
              />
            </>
          ) : null}
        </div>
      )}

      <section className="mt-8" aria-labelledby="funding-history-heading">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="funding-history-heading"
            className="font-display text-lg font-bold tracking-tight text-foreground"
          >
            Funding history
          </h2>
          {data && !loading && !error ? (
            <p className="text-sm text-muted" aria-live="polite">
              {formatNumber(data.total)} {data.total === 1 ? "contribution" : "contributions"}
            </p>
          ) : null}
        </div>

        <div className="mt-4">
          {loading ? (
            <FundingHistorySkeleton />
          ) : error ? (
            <ErrorState
              title="Could not load the funding history"
              message={error}
              onRetry={loadLatest}
            />
          ) : !data || data.items.length === 0 ? (
            <EmptyState
              icon={<HeartHandshake aria-hidden="true" className="size-5" />}
              title="No funding yet"
              description="Be the first to support LifeDrop. Every contribution helps keep blood donation requests free for everyone."
              action={
                <Button variant="primary" onPress={openFundModal}>
                  <HeartHandshake aria-hidden="true" className="size-4" />
                  Give Fund
                </Button>
              }
            />
          ) : (
            <>
              <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:block">
                <table className="w-full min-w-[560px] text-left text-sm">
                  <thead>
                    <tr className="bg-surface-secondary/70 text-xs tracking-wider text-muted uppercase">
                      <th scope="col" className="px-4 py-3 font-medium">
                        Contributor
                      </th>
                      <th scope="col" className="px-4 py-3 text-right font-medium">
                        Amount
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map((item) => (
                      <tr key={item.id} className="border-t border-border align-middle">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <UserAvatar name={item.userName} size="sm" />
                            <div className="min-w-0">
                              <p className="truncate font-medium text-foreground">{item.userName}</p>
                              <p className="text-xs text-muted">
                                {methodLabel(item.paymentMethod)}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right font-semibold whitespace-nowrap text-foreground">
                          {formatCurrency(item.amount, item.currency)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-muted">
                          {formatDate(item.date)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <ul className="grid gap-3 md:hidden">
                {data.items.map((item) => (
                  <li key={item.id} className="rounded-2xl border border-border bg-surface p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar name={item.userName} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{item.userName}</p>
                          <p className="text-xs text-muted">{methodLabel(item.paymentMethod)}</p>
                        </div>
                      </div>
                      <p className="shrink-0 font-semibold whitespace-nowrap text-foreground">
                        {formatCurrency(item.amount, item.currency)}
                      </p>
                    </div>
                    <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
                      <CalendarDays aria-hidden="true" className="size-3.5" />
                      {formatDate(item.date)}
                    </p>
                  </li>
                ))}
              </ul>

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
      </section>

      {/* ─── Give Fund modal ─── */}
      <Modal.Backdrop isOpen={fundOpen} onOpenChange={setFundOpen}>
        <Modal.Container>
          <Modal.Dialog className="sm:max-w-[460px]">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Icon className="bg-brand-soft text-brand-soft-foreground">
                <HeartHandshake aria-hidden="true" className="size-5" />
              </Modal.Icon>
              <Modal.Heading>Give Fund</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              <form onSubmit={submitFunding} noValidate className="space-y-5">
                <div>
                  <p id="preset-amount-label" className="text-sm font-medium text-foreground">
                    Choose an amount
                  </p>
                  <div
                    role="group"
                    aria-labelledby="preset-amount-label"
                    className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4"
                  >
                    {PRESET_AMOUNTS.map((preset) => {
                      const selected = amount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => selectPreset(preset)}
                          disabled={isSubmitting}
                          className={`inline-flex h-11 items-center justify-center rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus disabled:cursor-not-allowed disabled:opacity-60 ${
                            selected
                              ? "border-brand bg-brand-soft text-brand-soft-foreground"
                              : "border-border bg-surface text-foreground hover:border-brand/50 hover:bg-brand-soft"
                          }`}
                        >
                          {formatCurrency(preset, currency)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <NumberFormField
                  control={control}
                  name="amount"
                  label="Or enter a custom amount"
                  placeholder="Enter an amount"
                  minValue={MIN_AMOUNT}
                  maxValue={MAX_AMOUNT}
                  step={1}
                  isDisabled={isSubmitting}
                  description={`Any amount from ${MIN_AMOUNT.toLocaleString("en-US")} to ${MAX_AMOUNT.toLocaleString("en-US")} BDT. Preset choices update this field.`}
                />

                <p className="text-xs leading-relaxed text-muted">
                  Your name and contribution are recorded in the funding history. You will be
                  redirected to a secure Stripe checkout to finish the payment in Bangladeshi
                  Taka (BDT).
                </p>
              </form>
            </Modal.Body>
            <Modal.Footer>
              <Button
                variant="tertiary"
                isDisabled={isSubmitting}
                onPress={() => setFundOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                isPending={isSubmitting}
                onPress={() => void submitFunding()}
              >
                {isSubmitting ? "Processing…" : giveLabel}
              </Button>
            </Modal.Footer>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </div>
  );
}
