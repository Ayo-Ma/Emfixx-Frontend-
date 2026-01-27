"use client";

import PhoneInput, { Country } from "react-phone-number-input";
import "react-phone-number-input/style.css";

import {
  Control,
  Controller,
  FieldValues,
  Path,
} from "react-hook-form";

interface PhoneFieldProps<T extends FieldValues> {
  name: Path<T>;
  control: Control<T>;
  label?: string;
  error?: string;
  defaultCountry?: Country;
}

export function PhoneField<T extends FieldValues>({
  name,
  control,
  label,
  error,
  defaultCountry,
}: PhoneFieldProps<T>) {
  return (
    <div className="space-y-1">
      <label className="text-xs font-medium">{label}</label>

      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <PhoneInput
            {...field}
            international
            defaultCountry={defaultCountry}
            className="w-full px-4 py-2 bg-white border shadow-md rounded-3xl"
          />
        )}
      />

      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  );
}