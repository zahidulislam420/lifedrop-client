"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import {
  ArrowRight,
  Download,
  MapPin,
  RotateCcw,
  Search,
  ShieldCheck,
  UserSearch,
} from "lucide-react";
import { Button } from "@heroui/react";
import { SelectFormField, type SelectOption } from "@/components/forms/select-form-field";
import { BloodGroupBadge } from "@/components/ui/blood-group-badge";
import { RoleChip } from "@/components/ui/chips";
import { PaginationBar } from "@/components/ui/pagination-bar";
import { EmptyState, ErrorState, SkeletonBlock } from "@/components/ui/states";
import { UserAvatar } from "@/components/ui/user-avatar";
import { apiFetch, errorMessage } from "@/lib/api";
import { BLOOD_GROUPS, ROLE_LABELS } from "@/lib/constants";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import type { Paginated, PublicDonor } from "@/lib/types";
import { donorSearchSchema, type DonorSearchValues } from "@/lib/validators";

const PAGE_SIZE = 9;

interface SearchQuery {
  bloodGroup: string;
  district: string;
  upazila: string;
}

const BLOOD_GROUP_OPTIONS: SelectOption[] = BLOOD_GROUPS.map((group) => ({
  value: group,
  label: group,
}));

const DISTRICT_OPTIONS: SelectOption[] = DISTRICTS.map((district) => ({
  value: district.name,
  label: district.name,
}));

function describeQuery(query: SearchQuery): string {
  const parts: string[] = [];
  parts.push(query.bloodGroup ? `Blood group ${query.bloodGroup}` : "Any blood group");
  parts.push(query.district ? `District: ${query.district}` : "All districts");
  if (query.upazila) parts.push(`Upazila: ${query.upazila}`);
  return parts.join(" | ");
}

export function DonorSearch() {
  const [searched, setSearched] = useState(false);
  const [query, setQuery] = useState<SearchQuery | null>(null);
  const [page, setPage] = useState(1);
  const [reloadKey, setReloadKey] = useState(0);
  const [data, setData] = useState<Paginated<PublicDonor> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exporting, setExporting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<DonorSearchValues>({
    resolver: zodResolver(donorSearchSchema),
    defaultValues: { bloodGroup: "", district: "", upazila: "" },
  });

  const district = useWatch({ control, name: "district" }) ?? "";

  // Reset the upazila whenever the district changes, so the pair stays valid.
  const previousDistrict = useRef(district);
  useEffect(() => {
    if (previousDistrict.current !== district) {
      previousDistrict.current = district;
      setValue("upazila", "", { shouldValidate: false });
    }
  }, [district, setValue]);

  const upazilaOptions: SelectOption[] = useMemo(
    () => getUpazilas(district || "").map((name) => ({ value: name, label: name })),
    [district],
  );

  useEffect(() => {
    if (!query) return;
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const result = await apiFetch<Paginated<PublicDonor>>("/donors", {
          query: {
            page,
            limit: PAGE_SIZE,
            bloodGroup: query?.bloodGroup || undefined,
            district: query?.district || undefined,
            upazila: query?.upazila || undefined,
          },
          signal: controller.signal,
        });
        if (!controller.signal.aborted) setData(result);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(errorMessage(err, "We couldn't load donors right now. Please try again."));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [query, page, reloadKey]);

  const onSubmit = handleSubmit((values) => {
    setSearched(true);
    setQuery({
      bloodGroup: values.bloodGroup,
      district: values.district,
      upazila: values.upazila,
    });
    setPage(1);
    window.requestAnimationFrame(() => {
      document
        .getElementById("donor-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  const handleReset = useCallback(() => {
    reset({ bloodGroup: "", district: "", upazila: "" });
    setSearched(false);
    setQuery(null);
    setData(null);
    setError(null);
    setPage(1);
  }, [reset]);

  const retry = useCallback(() => {
    setReloadKey((key) => key + 1);
  }, []);

  const goToPage = useCallback((next: number) => {
    setPage(next);
    window.requestAnimationFrame(() => {
      document
        .getElementById("donor-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const handleDownload = useCallback(async () => {
    if (!data || data.items.length === 0 || !query) return;
    setExporting(true);
    try {
      const { jsPDF } = await import("jspdf");
      const doc = new jsPDF({ unit: "mm", format: "a4" });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 14;
      const bottomLimit = pageHeight - 16;

      const columns = [
        { label: "#", x: margin },
        { label: "Name", x: margin + 10 },
        { label: "Blood group", x: margin + 68 },
        { label: "District", x: margin + 94 },
        { label: "Upazila", x: margin + 134 },
        { label: "Role", x: margin + 172 },
      ];

      let cursorY = 0;
      const drawHeader = () => {
        doc.setFont("helvetica", "bold");
        doc.setFontSize(18);
        doc.setTextColor(200, 16, 46);
        doc.text("LifeDrop - Donor Search Results", margin, 20);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.setTextColor(90, 90, 90);
        doc.text(describeQuery(query), margin, 26);
        doc.text(
          `Showing ${data.items.length} of ${data.total} matching donors`,
          margin,
          31,
        );
        cursorY = 38;

        doc.setDrawColor(200, 200, 200);
        doc.setFillColor(245, 245, 245);
        doc.rect(margin, cursorY - 5, pageWidth - margin * 2, 7, "F");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(40, 40, 40);
        for (const column of columns) {
          doc.text(column.label, column.x, cursorY);
        }
        cursorY += 7;
      };

      drawHeader();

      doc.setFont("helvetica", "normal");
      doc.setFontSize(9);
      doc.setTextColor(30, 30, 30);

      data.items.forEach((donor, index) => {
        if (cursorY > bottomLimit) {
          doc.addPage();
          drawHeader();
          doc.setFont("helvetica", "normal");
          doc.setFontSize(9);
          doc.setTextColor(30, 30, 30);
        }
        const row = [
          String((data.page - 1) * data.limit + index + 1),
          donor.name.slice(0, 30),
          donor.bloodGroup,
          donor.district.slice(0, 20),
          donor.upazila.slice(0, 18),
          ROLE_LABELS[donor.role],
        ];
        row.forEach((cell, cellIndex) => {
          doc.text(cell, columns[cellIndex].x, cursorY);
        });
        doc.setDrawColor(230, 230, 230);
        doc.line(margin, cursorY + 2.5, pageWidth - margin, cursorY + 2.5);
        cursorY += 7;
      });

      doc.setFontSize(8);
      doc.setTextColor(120, 120, 120);
      doc.text(
        "Contact donors through the LifeDrop platform. Never share blood outside hospital guidance.",
        margin,
        pageHeight - 10,
      );

      doc.save("lifedrop-donors.pdf");
    } finally {
      setExporting(false);
    }
  }, [data, query]);

  const hasFieldError = Boolean(errors.bloodGroup || errors.district || errors.upazila);
  const rangeStart = data && data.total > 0 ? (data.page - 1) * data.limit + 1 : 0;
  const rangeEnd = data ? Math.min(data.page * data.limit, data.total) : 0;

  return (
    <div className="space-y-8">
      {/* ─── Search form ─── */}
      <form
        onSubmit={onSubmit}
        noValidate
        className="rounded-2xl border border-border/70 bg-surface p-5 sm:p-6"
        aria-label="Search donors"
      >
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectFormField
            control={control}
            name="bloodGroup"
            label="Blood group"
            placeholder="Any blood group"
            options={BLOOD_GROUP_OPTIONS}
            clearable
          />
          <SelectFormField
            control={control}
            name="district"
            label="District"
            placeholder="All districts"
            options={DISTRICT_OPTIONS}
            clearable
          />
          <SelectFormField
            control={control}
            name="upazila"
            label="Upazila"
            placeholder={district ? "All upazilas" : "Select a district first"}
            options={upazilaOptions}
            isDisabled={!district}
            clearable
          />
        </div>

        {hasFieldError ? (
          <p role="alert" className="mt-3 text-sm text-danger">
            {errors.bloodGroup?.message ?? errors.district?.message ?? errors.upazila?.message}
          </p>
        ) : null}

        <div className="mt-5 flex flex-col gap-3 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-xs text-muted">
            <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-success" />
            Donor contact details are never shown publicly.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            {searched ? (
              <Button variant="tertiary" onPress={handleReset} isDisabled={loading}>
                <RotateCcw aria-hidden="true" className="size-4" />
                Clear
              </Button>
            ) : null}
            <Button type="submit" variant="primary" isPending={loading && searched}>
              <Search aria-hidden="true" className="size-4" />
              Search
            </Button>
          </div>
        </div>
      </form>

      {/* ─── Results ─── */}
      <div id="donor-results" className="scroll-mt-24">
        {!searched ? (
          <div className="rounded-2xl border border-dashed border-border bg-surface/50 px-6 py-14 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-surface-secondary text-muted">
              <UserSearch aria-hidden="true" className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-lg font-bold text-foreground">
              Find a matching donor near you
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Pick a blood group, district or upazila above and press Search. Results
              will appear here with each donor&apos;s blood group and location.
            </p>
          </div>
        ) : loading ? (
          <div role="status" aria-live="polite">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-border/70 bg-surface p-5"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-4">
                    <SkeletonBlock className="size-12 rounded-full" />
                    <div className="flex-1 space-y-2">
                      <SkeletonBlock className="h-4 w-2/3" />
                      <SkeletonBlock className="h-3 w-1/2" />
                    </div>
                    <SkeletonBlock className="size-10 rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
            <span className="sr-only">Searching for donors…</span>
          </div>
        ) : error ? (
          <ErrorState
            title="Could not load donors"
            message={error}
            onRetry={retry}
            className="border-danger/30 bg-danger-soft/40"
          />
        ) : data && data.items.length === 0 ? (
          <EmptyState
            icon={<UserSearch aria-hidden="true" className="size-5" />}
            title="No donors match your search"
            description="Try another district or blood group, or post a request and let donors come to you."
            action={
              <Link
                href="/dashboard/create-donation-request"
                className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
              >
                Post a request
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
            }
          />
        ) : data ? (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-foreground">
                  {data.total} {data.total === 1 ? "donor" : "donors"} found
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Showing {rangeStart}–{rangeEnd} of {data.total}
                </p>
              </div>
              <Button variant="secondary" onPress={handleDownload} isPending={exporting}>
                <Download aria-hidden="true" className="size-4" />
                {exporting ? "Preparing PDF…" : "Download PDF"}
              </Button>
            </div>

            <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {data.items.map((donor) => (
                <li
                  key={donor.id}
                  className="flex items-center gap-4 rounded-2xl border border-border/70 bg-surface p-5 transition-colors hover:border-brand/40"
                >
                  <UserAvatar src={donor.avatar} name={donor.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate font-semibold text-foreground">{donor.name}</h3>
                      <RoleChip role={donor.role} />
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
                      <MapPin aria-hidden="true" className="size-4 shrink-0" />
                      <span className="truncate">
                        {donor.upazila}, {donor.district}
                      </span>
                    </p>
                  </div>
                  <BloodGroupBadge group={donor.bloodGroup} size="lg" />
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
          </>
        ) : null}
      </div>
    </div>
  );
}
