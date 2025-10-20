import { useState } from "react";

/**
 * A generic type-safe form hook
 * @param initialValues The initial form object
 * @returns {form, setField, resetForm}
 */
export function useFormFields<T extends object>(initialValues: T) {
  const [form, setForm] = useState<T>(initialValues);

  // Type-safe field setter
  const setField = <K extends keyof T>(key: K, value: T[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Reset form to defaults
  const resetForm = () => setForm(initialValues);

  return { form, setForm, setField, resetForm };
}
