import { create } from "zustand";

export interface FormSlice {
  values: Record<string, any>;
  errors: Record<string, string>;
  submitting: boolean;
}

interface FormStoreState {
  forms: Record<string, FormSlice>;
  ensureForm: (formKey: string) => void;
  setValue: (formKey: string, field: string, value: any) => void;
  setDefaults: (formKey: string, defaults: Record<string, any>) => void;
  setError: (formKey: string, field: string, message: string) => void;
  clearErrors: (formKey: string) => void;
  setSubmitting: (formKey: string, value: boolean) => void;
  resetForm: (formKey: string, defaults?: Record<string, any>) => void;
}

const emptySlice = (): FormSlice => ({ values: {}, errors: {}, submitting: false });

export const useFormStore = create<FormStoreState>((set, get) => ({
  forms: {},
  ensureForm: (formKey) => {
    if (!get().forms[formKey]) {
      set((s) => ({ forms: { ...s.forms, [formKey]: emptySlice() } }));
    }
  },
  setValue: (formKey, fieldName, value) =>
    set((s) => {
      const slice = s.forms[formKey] ?? emptySlice();
      return {
        forms: {
          ...s.forms,
          [formKey]: { ...slice, values: { ...slice.values, [fieldName]: value } },
        },
      };
    }),
  setDefaults: (formKey, defaults) =>
    set((s) => {
      const slice = s.forms[formKey] ?? emptySlice();
      return {
        forms: {
          ...s.forms,
          [formKey]: { ...slice, values: { ...defaults, ...slice.values } },
        },
      };
    }),
  setError: (formKey, fieldName, message) =>
    set((s) => {
      const slice = s.forms[formKey] ?? emptySlice();
      return {
        forms: {
          ...s.forms,
          [formKey]: { ...slice, errors: { ...slice.errors, [fieldName]: message } },
        },
      };
    }),
  clearErrors: (formKey) =>
    set((s) => {
      const slice = s.forms[formKey] ?? emptySlice();
      return { forms: { ...s.forms, [formKey]: { ...slice, errors: {} } } };
    }),
  setSubmitting: (formKey, value) =>
    set((s) => {
      const slice = s.forms[formKey] ?? emptySlice();
      return { forms: { ...s.forms, [formKey]: { ...slice, submitting: value } } };
    }),
  resetForm: (formKey, defaults = {}) =>
    set((s) => ({ forms: { ...s.forms, [formKey]: { values: { ...defaults }, errors: {}, submitting: false } } })),
}));
