"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, Trash2, UserPlus } from "lucide-react";
import { Button } from "@heroui/react";
import { BloodGroupSelect } from "@/components/forms/blood-group-select";
import { SelectFormField, type SelectOption } from "@/components/forms/select-form-field";
import { TextFormField } from "@/components/forms/text-form-field";
import { useToast } from "@/components/providers/toast-provider";
import { LoadingState } from "@/components/ui/states";
import { ApiError, apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { applyServerErrors } from "@/lib/form";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import { fileToAvatarDataUrl } from "@/lib/image";
import type { User } from "@/lib/types";
import { registerSchema, type RegisterValues } from "@/lib/validators";

const DISTRICT_OPTIONS: SelectOption[] = DISTRICTS.map((district) => ({
  value: district.name,
  label: district.name,
}));

// The form starts with no blood group picked; the schema narrows it to the 8 valid groups.
const EMPTY_BLOOD_GROUP = "" as unknown as RegisterValues["bloodGroup"];

export function RegisterForm() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();
  const { toast } = useToast();
  const [formError, setFormError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    setError,
    formState: { isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      avatar: "",
      bloodGroup: EMPTY_BLOOD_GROUP,
      district: "",
      upazila: "",
      password: "",
      confirmPassword: "",
    },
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
    () => getUpazilas(district).map((name) => ({ value: name, label: name })),
    [district],
  );

  // Already signed in: no need to register again.
  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const created = await apiFetch<User>("/auth/register", {
        method: "POST",
        body: values,
      });
      setUser(created);
      toast({
        title: "Welcome to LifeDrop!",
        description: "Your donor account is ready.",
        variant: "success",
      });
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      if (applyServerErrors(err, setError)) return;
      const message = errorMessage(err, "We couldn't create your account. Please try again.");
      if (err instanceof ApiError && err.status === 409) {
        setError("email", { type: "server", message });
        return;
      }
      setFormError(message);
      toast({ title: "Registration failed", description: message, variant: "error" });
    }
  });

  const handleAvatarChange = async (
    file: File | undefined,
    onChange: (value: string) => void,
  ) => {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await fileToAvatarDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "We couldn't process that image.");
      onChange("");
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-6 sm:p-8">
        <LoadingState label="Checking your session…" />
      </div>
    );
  }

  if (user) {
    return (
      <div className="rounded-2xl border border-border/70 bg-surface p-6 text-center sm:p-8">
        <p className="text-sm text-muted">
          You are already signed in as{" "}
          <span className="font-semibold text-foreground">{user.email}</span>. Taking you to
          your dashboard…
        </p>
        <Link
          href="/dashboard"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-brand px-5 text-sm font-semibold text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Go to dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border/70 bg-surface p-6 shadow-xl shadow-black/5 sm:p-8">
      <form onSubmit={onSubmit} noValidate className="space-y-5">
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {formError}
          </div>
        ) : null}

        <div className="grid gap-5 sm:grid-cols-2">
          <TextFormField
            control={control}
            name="name"
            label="Full name"
            placeholder="e.g. Rahim Uddin"
            autoComplete="name"
            isRequired
          />
          <TextFormField
            control={control}
            name="email"
            label="Email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            isRequired
          />
        </div>

        <Controller
          control={control}
          name="avatar"
          render={({ field, fieldState }) => {
            const errorId = `${field.name}-error`;
            return (
              <div>
                <p className="mb-1.5 text-sm font-medium text-foreground">
                  Profile photo
                  <span className="ml-0.5 text-brand" aria-hidden="true">
                    *
                  </span>
                </p>
                <div className="flex items-center gap-4">
                  <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-field">
                    {field.value ? (
                      <Image
                        src={field.value}
                        alt="Selected profile photo preview"
                        width={160}
                        height={160}
                        unoptimized
                        className="size-full object-cover"
                      />
                    ) : (
                      <ImagePlus aria-hidden="true" className="size-7 text-muted" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
                        {uploading ? (
                          <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                        ) : (
                          <ImagePlus aria-hidden="true" className="size-4 text-brand" />
                        )}
                        {field.value ? "Change photo" : "Upload photo"}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="sr-only"
                          aria-label="Upload profile photo"
                          aria-invalid={fieldState.invalid || undefined}
                          aria-describedby={fieldState.error ? errorId : undefined}
                          disabled={uploading}
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            event.currentTarget.value = "";
                            void handleAvatarChange(file, field.onChange);
                          }}
                        />
                      </label>
                      {field.value ? (
                        <button
                          type="button"
                          onClick={() => {
                            field.onChange("");
                            setUploadError(null);
                          }}
                          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium text-muted transition-colors hover:bg-danger-soft hover:text-danger focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                        >
                          <Trash2 aria-hidden="true" className="size-4" />
                          Remove
                        </button>
                      ) : null}
                    </div>
                    <p className="text-xs text-muted">
                      Square JPG, PNG or WebP, up to 5 MB. We resize it to 256×256 for you.
                    </p>
                    {fieldState.error ? (
                      <p id={errorId} role="alert" className="text-xs text-danger">
                        {fieldState.error.message}
                      </p>
                    ) : null}
                    {uploadError ? (
                      <p role="alert" className="text-xs text-danger">
                        {uploadError}
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            );
          }}
        />

        <BloodGroupSelect control={control} name="bloodGroup" isRequired />

        <div className="grid gap-5 sm:grid-cols-2">
          <SelectFormField
            control={control}
            name="district"
            label="District"
            options={DISTRICT_OPTIONS}
            placeholder="Select district"
            isRequired
          />
          <SelectFormField
            control={control}
            name="upazila"
            label="Upazila"
            options={upazilaOptions}
            placeholder={district ? "Select upazila" : "Choose a district first"}
            isRequired
            isDisabled={!district}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextFormField
            control={control}
            name="password"
            label="Password"
            type="password"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            isRequired
          />
          <TextFormField
            control={control}
            name="confirmPassword"
            label="Confirm password"
            type="password"
            placeholder="Repeat your password"
            autoComplete="new-password"
            isRequired
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          fullWidth
          isPending={isSubmitting || uploading}
          isDisabled={uploading}
          className="mt-2"
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-semibold text-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          Login
        </Link>
      </p>
    </div>
  );
}
