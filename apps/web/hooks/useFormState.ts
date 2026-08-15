import { useState, useCallback } from 'react';

export interface ValidationRule {
  required?: boolean;
  min?: number;
  max?: number;
  minLength?: number;
  pattern?: RegExp;
  custom?: (value: any, fields: Record<string, any>) => string | null | undefined;
  message?: string;
}

export type ValidationRules<T> = {
  [K in keyof T]?: ValidationRule;
};

export interface UseFormStateOptions<T extends Record<string, any>> {
  initialValues: T;
  rules?: ValidationRules<T>;
}

export function useFormState<T extends Record<string, any>>({
  initialValues,
  rules = {},
}: UseFormStateOptions<T>) {
  const [fields, setFields] = useState<T>(initialValues);
  const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = useCallback((name: keyof T, value: any) => {
    setFields((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => {
      if (prev[name]) {
        const next = { ...prev };
        delete next[name];
        return next;
      }
      return prev;
    });
  }, []);

  const setAllFields = useCallback((newValues: Partial<T>) => {
    setFields((prev) => ({ ...prev, ...newValues }));
    setErrors({});
  }, []);

  const validateField = useCallback((name: keyof T, value: any): string | null => {
    const rule = rules[name];
    if (!rule) return null;

    if (rule.required && (value === undefined || value === null || value === '' || (Array.isArray(value) && value.length === 0))) {
      return rule.message || `${String(name)} is required`;
    }

    if (typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) {
        return rule.message || `Minimum value is ${rule.min}`;
      }
      if (rule.max !== undefined && value > rule.max) {
        return rule.message || `Maximum value is ${rule.max}`;
      }
    }

    if (typeof value === 'string') {
      if (rule.minLength !== undefined && value.length < rule.minLength) {
        return rule.message || `Minimum length is ${rule.minLength} characters`;
      }
      if (rule.pattern && !rule.pattern.test(value)) {
        return rule.message || `Invalid format`;
      }
    }

    if (rule.custom) {
      const customErr = rule.custom(value, fields);
      if (customErr) return customErr;
    }

    return null;
  }, [rules, fields]);

  const validate = useCallback((): boolean => {
    const newErrors: Partial<Record<keyof T, string>> = {};
    let isValid = true;

    for (const key in rules) {
      const error = validateField(key, fields[key]);
      if (error) {
        newErrors[key] = error;
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  }, [rules, fields, validateField]);

  const reset = useCallback((newDefaults?: Partial<T>) => {
    setFields(newDefaults ? { ...initialValues, ...newDefaults } : initialValues);
    setErrors({});
    setIsSubmitting(false);
  }, [initialValues]);

  return {
    fields,
    errors,
    isSubmitting,
    setIsSubmitting,
    setField,
    setAllFields,
    validate,
    reset,
  };
}
