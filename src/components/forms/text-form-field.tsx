"use client";

import { Description, Input, Label, TextField } from "@heroui/react";
import { useId } from "react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export interface TextFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  type?: "text" | "email" | "password" | "date" | "time" | "tel" | "url";
  placeholder?: string;
  autoComplete?: string;
  description?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  min?: string;
  className?: string;
}

export function TextFormField<T extends FieldValues>({
  control,
  name,
  label,
  type = "text",
  placeholder,
  autoComplete,
  description,
  isRequired,
  isDisabled,
  isReadOnly,
  min,
  className,
}: TextFormFieldProps<T>) {
  const errorId = `${useId()}-error`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <TextField
          value={field.value ?? ""}
          onChange={field.onChange}
          onBlur={field.onBlur}
          name={field.name}
          type={type}
          isInvalid={Boolean(fieldState.error)}
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          isRequired={isRequired}
          fullWidth
          className={className}
        >
          <Label>{label}</Label>
          <Input
            ref={field.ref}
            placeholder={placeholder}
            autoComplete={autoComplete}
            min={min}
            aria-describedby={fieldState.error ? errorId : undefined}
          />
          {description && !fieldState.error ? (
            <Description>{description}</Description>
          ) : null}
          {fieldState.error ? (
            <p id={errorId} role="alert" className="px-1 text-xs text-danger">
              {fieldState.error.message}
            </p>
          ) : null}
        </TextField>
      )}
    />
  );
}
