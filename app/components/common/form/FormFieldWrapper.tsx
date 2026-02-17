import React from 'react';

interface FormFieldWrapperProps {
  label: React.ReactNode;
  error?: string;
  touched?: boolean;
  required?: boolean;
  children: React.ReactNode;
}

const FormFieldWrapper = ({ label, error, touched, required, children }: FormFieldWrapperProps) => {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-sm font-medium text-[var(--color-app-text-primary)] dark:text-gray-300">
        {label} {required && <span className="text-app-danger dark:text-red-400">*</span>}
      </label>
      {children}
      {touched && error && <span className="text-xs font-medium text-app-danger">{error}</span>}
    </div>
  );
};

export default FormFieldWrapper;
