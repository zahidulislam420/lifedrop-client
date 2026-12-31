"use client";

import { Description, Label, NumberField } from "@heroui/react";
import { useId } from "react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export interface NumberFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  description?: string;
  placeholder?: string;
  minValue?: number;
  maxValue?: number;
  step?: number;
  isRequired?: boolean;
  isDisabled?: boolean;
  className?: string;
}

export function NumberFormField<T extends FieldValues>({
  control,
  name,
  label,
  description,
  placeholder,
  minValue,
  maxValue,
  step,
  isRequired,
  isDisabled,
  className,
}: NumberFormFieldProps<T>) {
  const errorId = `${useId()}-error`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <NumberField
          value={typeof field.value === "number" ? field.value : NaN}
          onChange={(value) => field.onChange(Number.isNaN(value) ? undefined : value)}
          name={field.name}
          minValue={minValue}
          maxValue={maxValue}
          step={step}
          isInvalid={Boolean(fieldState.error)}
          isDisabled={isDisabled}
          isRequired={isRequired}
          fullWidth
          className={className}
        >
          <Label>{label}</Label>
          <NumberField.Group>
            <NumberField.DecrementButton />
            <NumberField.Input
              ref={field.ref}
              placeholder={placeholder}
              aria-describedby={fieldState.error ? errorId : undefined}
            />
            <NumberField.IncrementButton />
          </NumberField.Group>
          {description && !fieldState.error ? (
            <Description>{description}</Description>
          ) : null}
          {fieldState.error ? (
            <p id={errorId} role="alert" className="px-1 text-xs text-danger">
              {fieldState.error.message}
            </p>
          ) : null}
        </NumberField>
      )}
    />
  );
}
