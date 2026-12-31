"use client";

import { Description, Label, ListBox, Select } from "@heroui/react";
import { useId } from "react";
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectFormFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  label: string;
  options: readonly SelectOption[];
  placeholder?: string;
  description?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  clearable?: boolean;
  className?: string;
}

export function SelectFormField<T extends FieldValues>({
  control,
  name,
  label,
  options,
  placeholder = "Select an option",
  description,
  isRequired,
  isDisabled,
  clearable = false,
  className,
}: SelectFormFieldProps<T>) {
  const errorId = `${useId()}-error`;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => (
        <Select
          selectedKey={field.value ? String(field.value) : null}
          onSelectionChange={(key) => {
            field.onChange(key === null ? "" : String(key));
            field.onBlur();
          }}
          onBlur={field.onBlur}
          onClear={() => {
            field.onChange("");
            field.onBlur();
          }}
          name={field.name}
          placeholder={placeholder}
          isInvalid={Boolean(fieldState.error)}
          isDisabled={isDisabled}
          isRequired={isRequired}
          fullWidth
          className={className}
        >
          <Label>{label}</Label>
          <Select.Trigger aria-describedby={fieldState.error ? errorId : undefined}>
            <Select.Value />
            {clearable ? <Select.ClearButton /> : null}
            <Select.Indicator />
          </Select.Trigger>
          {description && !fieldState.error ? (
            <Description>{description}</Description>
          ) : null}
          <Select.Popover>
            <ListBox>
              {options.map((option) => (
                <ListBox.Item
                  key={option.value}
                  id={option.value}
                  textValue={option.label}
                >
                  <Label>{option.label}</Label>
                  <ListBox.ItemIndicator />
                </ListBox.Item>
              ))}
            </ListBox>
          </Select.Popover>
          {fieldState.error ? (
            <p id={errorId} role="alert" className="px-1 text-xs text-danger">
              {fieldState.error.message}
            </p>
          ) : null}
        </Select>
      )}
    />
  );
}
