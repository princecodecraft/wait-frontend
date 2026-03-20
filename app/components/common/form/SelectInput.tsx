'use client';
import { Select } from 'antd';
import { useField, useFormikContext } from 'formik';
import FormFieldWrapper from './FormFieldWrapper';

interface SelectInputProps {
  name: string;
  label: React.ReactNode;
  required?: boolean;
  options: { label: string; value: string | number | boolean | null | undefined }[];
  disabled?: boolean;
  placeholder?: string;
  defaultValue?: string | number | boolean | null;
  searchEnabled?: boolean;
  loading?: boolean;
  allowClear?: boolean;
  isMulti?: boolean;
  onChange?: (value: any) => void;
}

const SelectInput = ({
  name,
  label,
  required,
  options,
  disabled,
  placeholder,
  defaultValue,
  searchEnabled = true,
  isMulti = false,
  allowClear = false,
  onChange,
}: SelectInputProps) => {
  const [field, meta] = useField(name);
  const { setFieldValue } = useFormikContext();
  const selectorClasses = isMulti
    ? '[&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-app-default [&_.ant-select-selector]:!bg-app-surface hover:[&_.ant-select-selector]:!border-[var(--color-app-border-strong)] [&_.ant-select-selection-placeholder]:!text-[var(--color-app-text-subtle)] [&_.ant-select-selection-item]:!text-[var(--color-app-text-primary)] dark:[&_.ant-select-selector]:!bg-gray-900 dark:[&_.ant-select-selector]:!border-gray-700 dark:[&_.ant-select-selection-item]:!text-white dark:[&_.ant-select-selection-placeholder]:!text-gray-500'
    : '[&_.ant-select-selector]:!h-11 [&_.ant-select-selector]:!rounded-xl [&_.ant-select-selector]:!border-app-default [&_.ant-select-selector]:!bg-app-surface hover:[&_.ant-select-selector]:!border-[var(--color-app-border-strong)] [&_.ant-select-selection-item]:!leading-[2.5rem] [&_.ant-select-selection-item]:!text-[var(--color-app-text-primary)] [&_.ant-select-selection-placeholder]:!leading-[2.5rem] [&_.ant-select-selection-placeholder]:!text-[var(--color-app-text-subtle)] dark:[&_.ant-select-selector]:!bg-gray-900 dark:[&_.ant-select-selector]:!border-gray-700 dark:[&_.ant-select-selection-item]:!text-white dark:[&_.ant-select-selection-placeholder]:!text-gray-500 dark:[&_.ant-select-arrow]:!text-gray-400';
  const normalizedOptions = options
    .filter(option => option.value !== null && option.value !== undefined)
    .map((option: any, index: number) => ({
      label: option.label,
      value: option.value,
      disabled: option.disabled,
      key: `${name}-${String(option.value)}-${index}`,
    }));

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <Select
        value={field.value ?? defaultValue}
        onChange={val => {
          setFieldValue(name, val);
          if (onChange) onChange(val);
        }}
        options={normalizedOptions}
        disabled={disabled}
        placeholder={placeholder}
        className={`w-full ${selectorClasses}`}
        size="large"
        showSearch={searchEnabled}
        mode={isMulti ? 'multiple' : undefined}
        optionFilterProp="label"
        allowClear={allowClear}
        filterOption={(input, option) =>
          (option?.label ?? '').toString()?.toLowerCase()?.includes(input?.toLowerCase())
        }
      />
    </FormFieldWrapper>
  );
};

export default SelectInput;
