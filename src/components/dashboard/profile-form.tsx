"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Check,
  Droplet,
  ImagePlus,
  Loader2,
  Mail,
  MapPin,
  Pencil,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@heroui/react";
import { BloodGroupSelect } from "@/components/forms/blood-group-select";
import { SelectFormField, type SelectOption } from "@/components/forms/select-form-field";
import { TextFormField } from "@/components/forms/text-form-field";
import { useToast } from "@/components/providers/toast-provider";
import { PageHeader } from "@/components/ui/page-header";
import { ReadOnlyField } from "@/components/ui/read-only-field";
import { UserAvatar } from "@/components/ui/user-avatar";
import { ApiError, apiFetch, errorMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { applyServerErrors } from "@/lib/form";
import { DISTRICTS, getUpazilas } from "@/lib/geo";
import { fileToAvatarDataUrl } from "@/lib/image";
import type { User } from "@/lib/types";
import { profileSchema, type ProfileValues } from "@/lib/validators";

const DISTRICT_OPTIONS: SelectOption[] = DISTRICTS.map((district) => ({
  value: district.name,
  label: district.name,
}));

export function ProfileForm() {
  const { user } = useAuth();
  if (!user) return null;
  return <ProfileDetails key={user.id} user={user} />;
}

function ProfileDetails({ user }: { user: User }) {
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [editing, setEditing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [avatar, setAvatar] = useState(user.avatar ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const avatarErrorId = useId();

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    setError,
    formState: { isSubmitting },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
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

  function startEditing() {
    reset({
      name: user.name,
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
    });
    previousDistrict.current = user.district;
    setAvatar(user.avatar ?? "");
    setFormError(null);
    setUploadError(null);
    setEditing(true);
  }

  function cancelEditing() {
    reset({
      name: user.name,
      bloodGroup: user.bloodGroup,
      district: user.district,
      upazila: user.upazila,
    });
    previousDistrict.current = user.district;
    setAvatar(user.avatar ?? "");
    setFormError(null);
    setUploadError(null);
    setEditing(false);
  }

  const onSubmit = handleSubmit(async (values) => {
    setFormError(null);
    try {
      const updated = await apiFetch<User>("/users/me", {
        method: "PATCH",
        body: { ...values, avatar },
      });
      setUser(updated);
      setAvatar(updated.avatar ?? "");
      setEditing(false);
      toast({
        title: "Profile updated",
        description: "Your changes have been saved.",
        variant: "success",
      });
    } catch (err) {
      if (applyServerErrors(err, setError)) return;
      const message = errorMessage(
        err,
        "We couldn't update your profile. Please try again.",
      );
      if (err instanceof ApiError && err.status === 400 && /avatar/i.test(message)) {
        setUploadError(message);
        return;
      }
      setFormError(message);
      toast({ title: "Update failed", description: message, variant: "error" });
    }
  });

  async function handleAvatarChange(file: File | undefined) {
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      setAvatar(await fileToAvatarDataUrl(file));
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "We couldn't process that image.",
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <PageHeader
        eyebrow="Dashboard"
        title="Profile"
        description="Your personal details, blood group and location. Keep them up to date so donors and requesters can find you."
      />

      <section
        aria-labelledby="profile-details-heading"
        className="mt-6 rounded-2xl border border-border/70 bg-surface p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2
            id="profile-details-heading"
            className="font-display text-lg font-bold tracking-tight text-foreground"
          >
            Personal information
          </h2>
          {editing ? (
            <span className="text-xs font-medium text-muted">Editing</span>
          ) : (
            <Button variant="secondary" size="sm" onPress={startEditing}>
              <Pencil aria-hidden="true" className="size-4" />
              Edit
            </Button>
          )}
        </div>

        {editing ? (
          <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5">
            {formError ? (
              <div
                role="alert"
                className="rounded-xl border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
              >
                {formError}
              </div>
            ) : null}

            {/* Avatar preview + upload */}
            <div>
              <p className="mb-1.5 text-sm font-medium text-foreground">
                Profile photo
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-field">
                  {avatar ? (
                    <Image
                      src={avatar}
                      alt="Profile photo preview"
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
                  <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-border bg-background px-4 text-sm font-semibold text-foreground transition-colors hover:border-brand/50 hover:bg-brand-soft has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus">
                    {uploading ? (
                      <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                    ) : (
                      <ImagePlus aria-hidden="true" className="size-4 text-brand" />
                    )}
                    {avatar ? "Change photo" : "Upload photo"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif"
                      className="sr-only"
                      aria-label="Upload profile photo"
                      aria-describedby={uploadError ? avatarErrorId : undefined}
                      disabled={uploading}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        event.currentTarget.value = "";
                        void handleAvatarChange(file);
                      }}
                    />
                  </label>
                  <p className="text-xs text-muted">
                    Square JPG, PNG or WebP, up to 5 MB. We resize it to 256×256 for you.
                  </p>
                  {uploadError ? (
                    <p id={avatarErrorId} role="alert" className="text-xs text-danger">
                      {uploadError}
                    </p>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <TextFormField
                control={control}
                name="name"
                label="Full name"
                placeholder="e.g. Rahim Uddin"
                autoComplete="name"
                isRequired
              />
              <ReadOnlyField
                label="Email"
                value={user.email}
                icon={<Mail className="size-4" />}
                hint="Email can't be changed."
              />
            </div>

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

            <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="tertiary"
                isDisabled={isSubmitting || uploading}
                onPress={cancelEditing}
              >
                <X aria-hidden="true" className="size-4" />
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                isPending={isSubmitting}
                isDisabled={uploading}
              >
                <Check aria-hidden="true" className="size-4" />
                Save changes
              </Button>
            </div>
          </form>
        ) : (
          <div className="mt-5 space-y-5">
            <div className="flex items-center gap-4">
              <UserAvatar src={user.avatar} name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-foreground">
                  {user.name}
                </p>
                <p className="truncate text-sm text-muted">{user.email}</p>
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <ReadOnlyField
                label="Full name"
                value={user.name}
                icon={<UserRound className="size-4" />}
              />
              <ReadOnlyField
                label="Email"
                value={user.email}
                icon={<Mail className="size-4" />}
                hint="Email can't be changed."
              />
              <ReadOnlyField
                label="Blood group"
                value={user.bloodGroup}
                icon={<Droplet className="size-4" />}
              />
              <ReadOnlyField
                label="District"
                value={user.district}
                icon={<MapPin className="size-4" />}
              />
              <ReadOnlyField
                label="Upazila"
                value={user.upazila}
                icon={<MapPin className="size-4" />}
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
