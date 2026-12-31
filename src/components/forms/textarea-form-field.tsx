"use client";

import { Description, Label, TextArea, TextField } from "@heroui/react";
import { useId } from "react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export interface TextAreaFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  placeholder?: string;
  description?: string;
  rows?: number;
  isRequired?: boolean;
  isDisabled?: boolean;
  isReadOnly?: boolean;
  className?: string;
}

export function TextAreaFormField<T extends FieldValues>({
  control,
  name,
  label,
  placeholder,
  description,
  rows = 4,
  isRequired,
  isDisabled,
  isReadOnly,
  className,
}: TextAreaFormFieldProps<T>) {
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
          isInvalid={Boolean(fieldState.error)}
          isDisabled={isDisabled}
          isReadOnly={isReadOnly}
          isRequired={isRequired}
          fullWidth
          className={className}
        >
          <Label>{label}</Label>
          <TextArea
            ref={field.ref}
            rows={rows}
            placeholder={placeholder}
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
