'use client';
import { Input } from 'antd';
import { useField } from 'formik';
import { ReactNode, ChangeEvent } from 'react';
import FormFieldWrapper from './FormFieldWrapper';

const { TextArea } = Input;

interface TextAreaInputProps {
  name: string;
  label: ReactNode;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  rows?: number;
  autoSize?: boolean | { minRows?: number; maxRows?: number };
  prefix?: ReactNode;
  suffix?: ReactNode;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  onChange?: (value: string) => void; // optional external change handler
}

const TextAreaInput = ({
  name,
  label,
  required,
  placeholder,
  disabled,
  rows = 3,
  autoSize,
  prefix,
  suffix,
  minLength,
  maxLength,
  pattern,
  onChange,
}: TextAreaInputProps) => {
  const [field, meta, helpers] = useField<string>(name);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;

    // optional pattern check at input level (prevents invalid input)
    if (pattern && !new RegExp(pattern).test(value) && value !== '') return;

    // enforce maxLength
    if (maxLength && value.length > maxLength) return;

    helpers.setValue(value);

    // trigger external onChange if provided
    if (onChange) onChange(value);
  };

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <TextArea
        {...field}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
        autoSize={autoSize}
        style={{ resize: 'none' }}
        className="!rounded-xl !border-app-default !bg-app-surface !text-[var(--color-app-text-primary)] placeholder:!text-[var(--color-app-text-subtle)] hover:!border-[var(--color-app-border-strong)] focus:!border-[var(--color-app-primary)] focus:!shadow-none dark:!bg-gray-900 dark:!border-gray-700 dark:!text-white dark:placeholder:!text-gray-500"
        size="large"
        minLength={minLength}
        maxLength={maxLength}
        onChange={handleChange}
      />
    </FormFieldWrapper>
  );
};

export default TextAreaInput;
