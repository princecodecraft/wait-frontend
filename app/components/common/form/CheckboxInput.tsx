'use client';
import { Checkbox } from 'antd';
import { useField } from 'formik';
import FormFieldWrapper from './FormFieldWrapper';

interface CheckboxInputProps {
  name: string;
  label: string;
  required?: boolean;
  disabled?: boolean;
}

const CheckboxInput = ({ name, label, required, disabled }: CheckboxInputProps) => {
  const [field, meta, helpers] = useField({ name, type: 'checkbox' });

  return (
    <FormFieldWrapper
      label={label}
      error={meta.error}
      touched={meta.touched}
      required={required}
    >
      <Checkbox
        checked={field.value}
        onChange={(e) => helpers.setValue(e.target.checked)}
        onBlur={() => helpers.setTouched(true)}
        disabled={disabled}
        className="rounded-md"
      >
      </Checkbox>
    </FormFieldWrapper>
  );
};

export default CheckboxInput;