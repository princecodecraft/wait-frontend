'use client';
import { Input } from 'antd';
import { useField } from 'formik';
import { ReactNode } from 'react';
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
}: TextInputProps) => {
  const [field, meta] = useField(name);

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <Input
        {...field}
        type={type}
        placeholder={placeholder}
        prefix={prefix}
        suffix={suffix}
        disabled={disabled}
        className="rounded-md"
        size="large"
      />
    </FormFieldWrapper>
  );
};

export default TextInput;
