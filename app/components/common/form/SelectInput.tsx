'use client';
import { Select } from 'antd';
import { useField, useFormikContext } from 'formik';
import FormFieldWrapper from './FormFieldWrapper';

interface SelectInputProps {
  name: string;
  label: string;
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
  const normalizedOptions = options.map((option, index) => ({
    ...option,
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
        className="w-full"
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
