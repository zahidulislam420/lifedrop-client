"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  CalendarClock,
  Droplet,
  FileText,
  MapPin,
  Save,
  Send,
  UserRound,
} from "lucide-react";
import { Button } from "@heroui/react";
import { BloodGroupSelect } from "@/components/forms/blood-group-select";
import { SelectFormField, type SelectOption } from "@/components/forms/select-form-field";
import { TextAreaFormField } from "@/components/forms/textarea-form-field";
import { TextFormField } from "@/components/forms/text-form-field";
import { AccessDenied } from "@/components/dashboard/access-denied";
import { useToast } from "@/components/providers/toast-provider";
import { PageHeader } from "@/components/ui/page-header";
import { ReadOnlyField } from "@/components/ui/read-only-field";
import { ErrorState, SkeletonBlock } from "@/components/ui/states";
import { ApiError, apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { applyServerErrors } from "@/lib/form";
import { todayISO } from "@/lib/format";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import type { DonationRequest } from "@/lib/types";
import { requestFormSchema, type RequestFormValues } from "@/lib/validators";

const LIST_HREF = "/dashboard/my-donation-requests";

const DISTRICT_OPTIONS: SelectOption[] = DISTRICTS.map((district) => ({
  value: district.name,
  label: district.name,
}));

// The form starts with no blood group picked; the schema narrows it to the 8 valid groups.
const EMPTY_BLOOD_GROUP = "" as unknown as RequestFormValues["bloodGroup"];

interface RequestFormProps {
  mode: "create" | "edit";
  requestId?: string;
}

export function RequestForm({ mode, requestId }: RequestFormProps) {
  if (mode === "create") return <RequestFormFields mode="create" request={null} />;
  return <EditRequestLoader requestId={requestId ?? ""} />;
}

function FormSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <span className="sr-only">Loading the donation request…</span>
      <div className="space-y-3">
        <SkeletonBlock className="h-4 w-28" />
        <SkeletonBlock className="h-8 w-64" />
        <SkeletonBlock className="h-4 w-full max-w-xl" />
      </div>
      <div className="rounded-2xl border border-border/70 bg-surface p-5 sm:p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="space-y-2">
              <SkeletonBlock className="h-4 w-24" />
              <SkeletonBlock className="h-11 w-full" />
            </div>
          ))}
        </div>
        <SkeletonBlock className="mt-6 h-28 w-full" />
      </div>
    </div>
  );
}

function EditRequestLoader({ requestId }: { requestId: string }) {
  const { user } = useAuth();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const validId = /^[a-f\d]{24}$/i.test(requestId);

  useEffect(() => {
    if (!validId) return;
    const controller = new AbortController();
    apiFetch<DonationRequest>(`/requests/${requestId}`, { signal: controller.signal })
      .then((result) => {
        if (controller.signal.aborted) return;
        setRequest(result);
        setError(null);
        setNotFound(false);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) return;
        if (err instanceof ApiError && err.status === 404) {
          setNotFound(true);
        } else {
          setError(errorMessage(err, "Could not load this request. Please try again."));
        }
        setLoading(false);
      });
    return () => controller.abort();
  }, [requestId, validId, reloadKey]);

  if (!validId || notFound) {
    return (
      <>
        <PageHeader
          eyebrow="Dashboard"
          title="Edit Donation Request"
          description="Update the details of a blood donation request you posted."
        />
        <ErrorState
          className="mt-8"
          title="Request not found"
          message="This request may have been deleted or the link is incorrect."
        />
        <div className="mt-4 flex justify-center">
          <Link
            href={LIST_HREF}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-brand-bright focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Back to my requests
          </Link>
        </div>
      </>
    );
  }

  if (loading) return <FormSkeleton />;

  if (error || !request) {
    return (
      <>
        <PageHeader
          eyebrow="Dashboard"
          title="Edit Donation Request"
          description="Update the details of a blood donation request you posted."
        />
        <ErrorState
          className="mt-8"
          title="Could not load this request"
          message={error ?? "Something went wrong while fetching this request."}
          onRetry={() => {
            setLoading(true);
            setError(null);
            setReloadKey((key) => key + 1);
          }}
        />
      </>
    );
  }

  const isOwner = user?.id === request.requester.id;
  const isAdmin = user?.role === "admin";
  if (!isOwner && !isAdmin) {
    return <AccessDenied message="Only the person who posted this request or an administrator can edit it." />;
  }

  return <RequestFormFields key={request.id} mode="edit" request={request} />;
}

interface RequestFormFieldsProps {
  mode: "create" | "edit";
  request: DonationRequest | null;
}

function RequestFormFields({ mode, request }: RequestFormFieldsProps) {
  const router = useRouter();
  const { user } = useAuth();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const isEdit = mode === "edit" && request !== null;

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { isSubmitting },
  } = useForm<RequestFormValues>({
    resolver: zodResolver(requestFormSchema),
    defaultValues: {
      recipientName: request?.recipientName ?? "",
      recipientDistrict: request?.recipientDistrict ?? "",
      recipientUpazila: request?.recipientUpazila ?? "",
      hospitalName: request?.hospitalName ?? "",
      fullAddress: request?.fullAddress ?? "",
      bloodGroup: (request?.bloodGroup ?? EMPTY_BLOOD_GROUP) as RequestFormValues["bloodGroup"],
      donationDate: request?.donationDate ?? todayISO(),
      donationTime: request?.donationTime ?? "",
      requestMessage: request?.requestMessage ?? "",
    },
  });

  const recipientDistrict = useWatch({ control, name: "recipientDistrict" }) ?? "";

  // Reset the upazila whenever the district changes, so the pair stays valid.
  const previousDistrict = useRef(recipientDistrict);
  useEffect(() => {
    if (previousDistrict.current !== recipientDistrict) {
      previousDistrict.current = recipientDistrict;
      setValue("recipientUpazila", "", { shouldValidate: false });
    }
  }, [recipientDistrict, setValue]);

  const upazilaOptions: SelectOption[] = useMemo(
    () => getUpazilas(recipientDistrict).map((name) => ({ value: name, label: name })),
    [recipientDistrict],
  );

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      if (isEdit) {
        await apiFetch<DonationRequest>(`/requests/${request.id}`, {
          method: "PATCH",
          body: values,
        });
        toast({
          title: "Request updated",
          description: "Your changes have been saved.",
          variant: "success",
        });
      } else {
        await apiFetch<DonationRequest>("/requests", {
          method: "POST",
          body: values,
        });
        toast({
          title: "Request posted",
          description: "Your blood donation request is now visible to donors.",
          variant: "success",
        });
      }
      router.push(LIST_HREF);
    } catch (err) {
      if (applyServerErrors(err, setError)) return;
      const message = errorMessage(
        err,
        isEdit
          ? "We couldn't save your changes. Please try again."
          : "We couldn't post your request. Please try again.",
      );
      setFormError(message);
      toast({
        title: isEdit ? "Could not update the request" : "Could not post the request",
        description: message,
        variant: "error",
      });
    }
  });

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title={isEdit ? "Edit Donation Request" : "Create Donation Request"}
        description={
          isEdit
            ? "Update the patient, location, or timing details. Your changes appear on the public request page right away."
            : "Tell donors who needs blood, where, and when. Your request goes live as pending so donors can find and accept it."
        }
        actions={
          <Link
            href={LIST_HREF}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            My requests
          </Link>
        }
      />

      <form
        onSubmit={onSubmit}
        noValidate
        className="mt-6 rounded-2xl border border-border/70 bg-surface p-5 sm:p-6"
      >
        {formError ? (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <fieldset className="border-0 p-0">
          <legend className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <UserRound aria-hidden="true" className="size-4 text-brand" />
            Requester
          </legend>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <ReadOnlyField
              label="Your name"
              value={user?.name ?? "—"}
              icon={<UserRound className="size-4" />}
              hint="Shown to donors as the person who posted this request."
            />
            <ReadOnlyField
              label="Your email"
              value={user?.email ?? "—"}
              icon={<FileText className="size-4" />}
              hint="Donors and volunteers use this to reach you."
            />
          </div>
        </fieldset>

        <hr className="my-6 border-border" />

        <fieldset className="border-0 p-0">
          <legend className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <Droplet aria-hidden="true" className="size-4 text-brand" />
            Patient &amp; blood needed
          </legend>
          <div className="mt-4 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextFormField
                control={control}
                name="recipientName"
                label="Recipient name"
                placeholder="e.g. Ayesha Siddiqua"
                isRequired
              />
              <TextFormField
                control={control}
                name="hospitalName"
                label="Hospital name"
                placeholder="e.g. Dhaka Medical College Hospital"
                isRequired
              />
            </div>
            <BloodGroupSelect control={control} name="bloodGroup" isRequired />
          </div>
        </fieldset>

        <hr className="my-6 border-border" />

        <fieldset className="border-0 p-0">
          <legend className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <MapPin aria-hidden="true" className="size-4 text-brand" />
            Location
          </legend>
          <div className="mt-4 grid gap-5 sm:grid-cols-2">
            <SelectFormField
              control={control}
              name="recipientDistrict"
              label="Recipient district"
              options={DISTRICT_OPTIONS}
              placeholder="Select a district"
              isRequired
            />
            <SelectFormField
              control={control}
              name="recipientUpazila"
              label="Recipient upazila"
              options={upazilaOptions}
              placeholder={recipientDistrict ? "Select an upazila" : "Select a district first"}
              isDisabled={!recipientDistrict}
              isRequired
            />
            <TextFormField
              control={control}
              name="fullAddress"
              label="Full address"
              placeholder="e.g. Ward 5, House 12, Road 3, Dhanmondi"
              className="sm:col-span-2"
              isRequired
            />
          </div>
        </fieldset>

        <hr className="my-6 border-border" />

        <fieldset className="border-0 p-0">
          <legend className="flex items-center gap-2 text-sm font-semibold text-foreground">
            <CalendarClock aria-hidden="true" className="size-4 text-brand" />
            Timing &amp; message
          </legend>
          <div className="mt-4 space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextFormField
                control={control}
                name="donationDate"
                label="Donation date"
                type="date"
                isRequired
              />
              <TextFormField
                control={control}
                name="donationTime"
                label="Donation time"
                type="time"
                isRequired
              />
            </div>
            <TextAreaFormField
              control={control}
              name="requestMessage"
              label="Request message"
              placeholder="Explain the patient's condition and why the blood is needed."
              description="A short, clear note helps donors decide quickly."
              rows={5}
              isRequired
            />
          </div>
        </fieldset>

        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted">
            {isEdit
              ? "Status is managed from your requests list."
              : "New requests start as Pending until a donor accepts."}
          </p>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
            <Link
              href={LIST_HREF}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              Cancel
            </Link>
            <Button type="submit" variant="primary" isPending={isSubmitting}>
              {isSubmitting ? (
                isEdit ? (
                  "Saving…"
                ) : (
                  "Posting…"
                )
              ) : (
                <>
                  {isEdit ? (
                    <Save aria-hidden="true" className="size-4" />
                  ) : (
                    <Send aria-hidden="true" className="size-4" />
                  )}
                  {isEdit ? "Save changes" : "Post request"}
                </>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
