"use client";

import { useId } from "react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";
import { BLOOD_GROUPS } from "@/lib/constants";

export interface BloodGroupSelectProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label?: string;
  isRequired?: boolean;
  className?: string;
}

/**
 * Eight pill tiles for picking a blood group, wired to react-hook-form as an
 * accessible radio group.
 */
export function BloodGroupSelect<T extends FieldValues>({
  control,
  name,
  label = "Blood group",
  isRequired,
  className = "",
}: BloodGroupSelectProps<T>) {
  const labelId = useId();
  const errorId = `${labelId}-error`;

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <fieldset
          className={className}
          aria-describedby={fieldState.error ? errorId : undefined}
        >
          <legend className="mb-1.5 text-sm font-medium text-foreground">
            {label}
            {isRequired ? (
              <span className="ml-0.5 text-brand" aria-hidden="true">
                *
              </span>
            ) : null}
          </legend>
          <div
            role="radiogroup"
            aria-labelledby={labelId}
            aria-required={isRequired || undefined}
            aria-invalid={fieldState.invalid || undefined}
            className="grid grid-cols-4 gap-2"
          >
            {BLOOD_GROUPS.map((group) => {
              const selected = field.value === group;
              return (
                <button
                  key={group}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    field.onChange(group);
                    field.onBlur();
                  }}
                  className={`flex h-11 items-center justify-center rounded-xl border text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus ${
                    selected
                      ? "border-brand bg-brand text-white shadow-md shadow-brand/25"
                      : "border-border bg-field text-foreground hover:border-brand/50 hover:bg-brand-soft"
                  }`}
                >
                  {group}
                </button>
              );
            })}
          </div>
          {fieldState.error ? (
            <p id={errorId} role="alert" className="mt-1.5 text-xs text-danger">
              {fieldState.error.message}
            </p>
          ) : null}
        </fieldset>
      )}
    />
  );
}
