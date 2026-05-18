import type { ReactNode } from 'react';

interface FormFieldProps {
  label: string;
  htmlFor?: string;
  helper?: string;
  children: ReactNode;
}

export function FormField({ children, helper, htmlFor, label }: FormFieldProps) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-2 block text-sm font-semibold text-coffee-cream">{label}</span>
      {children}
      {helper ? <span className="mt-1 block text-xs text-coffee-cream/50">{helper}</span> : null}
    </label>
  );
}
