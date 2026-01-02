'use client';
import { Input } from 'antd';
import { useField } from 'formik';
import { ReactNode, useCallback } from 'react';
import FormFieldWrapper from './FormFieldWrapper';

interface TextInputProps {
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  disabled?: boolean;
  type?: 'text' | 'email' | 'password' | 'number';
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  min?: number;
  max?: number;
  transform?: (value: string) => string;
  numberMode?: 'integer' | 'decimal';
}

const TextInput = ({
  name,
  label,
  required,
  placeholder,
  prefix,
  suffix,
  disabled,
  type = 'text',
  minLength,
  maxLength,
  pattern,
  min,
  max,
  transform,
  numberMode = 'decimal',
}: TextInputProps) => {
  const [field, meta, helpers] = useField(name);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      let value = e.target.value;

      if (transform) value = transform(value);

      if (type === 'number') {
        if (numberMode === 'integer') {
          value = value.replace(/[^0-9]/g, '');
        } else {
          value = value.replace(/[^0-9.-]/g, '');
        }

        if (maxLength && value.length > maxLength) {
          value = value.slice(0, maxLength);
        }

        if (value !== '') {
          const numericValue = Number(value);
          if (!Number.isNaN(numericValue)) {
            if (min !== undefined && numericValue < min) value = String(min);
            if (max !== undefined && numericValue > max) value = String(max);
          }
        }
      } else {
        if (maxLength && value.length > maxLength) {
          value = value.slice(0, maxLength);
        }
        if (pattern && value !== '' && !new RegExp(pattern).test(value)) {
          return;
        }
      }

      helpers.setValue(value);
    },
    [helpers, maxLength, min, max, pattern, type, transform, numberMode],
  );

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <Input
        {...field}
        type={type}
        placeholder={placeholder}
        prefix={prefix}
        suffix={suffix}
        disabled={disabled}
        minLength={minLength}
        maxLength={maxLength}
        pattern={pattern}
        onChange={handleChange}
        min={type === 'number' ? min : undefined}
        max={type === 'number' ? max : undefined}
        className={`rounded-md ${
          type === 'number'
            ? '[appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none'
            : ''
        }`}
        size="large"
      />
    </FormFieldWrapper>
  );
};

export default TextInput;
