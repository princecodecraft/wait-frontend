import React from 'react';

interface FormFieldWrapperProps {
  label: string;
  error?: string;
  touched?: boolean;
  required?: boolean;
  children: React.ReactNode;
}

const FormFieldWrapper = ({ label, error, touched, required, children }: FormFieldWrapperProps) => {
  return (
    <div className="flex flex-col gap-1">
      <label className="font-medium text-gray-700 dark:text-gray-300">
        {label} {required && <span className="text-red-500 dark:text-red-300">*</span>}
      </label>
      {children}
      {touched && error && <span className="text-red-500 dark:text-red-300 text-sm">{error}</span>}
    </div>
  );
};

export default FormFieldWrapper;
