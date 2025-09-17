'use client';
import { Input } from 'antd';
import { useField } from 'formik';
import { ReactNode } from 'react';
import FormFieldWrapper from './FormFieldWrapper';

const { TextArea } = Input;

interface TextAreaInputProps {
    name: string;
    label: string;
    required?: boolean;
    placeholder?: string;
    disabled?: boolean;
    rows?: number;
    autoSize?: boolean | { minRows?: number; maxRows?: number };
    prefix?: ReactNode; // kept for consistency, though TextArea usually doesn’t use prefix/suffix
    suffix?: ReactNode;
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
}: TextAreaInputProps) => {
    const [field, meta] = useField(name);

    return (
        <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
            <TextArea
                {...field}
                placeholder={placeholder}
                disabled={disabled}
                rows={rows}
                autoSize={autoSize}
                style={{ resize: 'none' }}
                className="rounded-md"
            />
        </FormFieldWrapper>
    );
};

export default TextAreaInput;