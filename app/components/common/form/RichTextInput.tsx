'use client';
import dynamic from 'next/dynamic';
import { useField } from 'formik';
import FormFieldWrapper from './FormFieldWrapper';

const ReactQuill = dynamic(() => import('react-quill-new'), { ssr: false });
import 'react-quill-new/dist/quill.snow.css';
interface RichTextInputProps {
  name: string;
  label: string;
  required?: boolean;
  placeholder?: string;
  height?: number;
  disabled?: boolean;
  minLength?: number;
  maxLength?: number;
}

const RichTextInput = ({
  name,
  label,
  required,
  placeholder,
  height = 150,
  disabled = false,
  minLength,
  maxLength,
}: RichTextInputProps) => {
  const [field, meta, helpers] = useField(name);

  const modules = {
    toolbar: [
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['clean'],
    ],
  };

  const handleChange = (val: string) => {
    const text = val.replace(/<[^>]+>/g, ''); // strip HTML tags
    if (maxLength && text.length > maxLength) return; // stop updating if over maxLength
    helpers.setValue(val);
  };

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <div
        className="
          overflow-hidden rounded-xl border border-app-default bg-app-surface dark:bg-gray-900 dark:border-gray-700
          [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-app-default [&_.ql-toolbar]:p-1 dark:[&_.ql-toolbar]:border-gray-700
          [&_.ql-toolbar_button]:p-1 [&_.ql-toolbar_button]:mx-0.5
          [&_.ql-toolbar_svg]:h-4 [&_.ql-toolbar_svg]:w-4 [&_.ql-toolbar_svg]:stroke-[var(--color-app-text-muted)] dark:[&_.ql-toolbar_svg]:stroke-gray-400
          [&_.ql-container]:border-0
          [&_.ql-editor]:min-h-[120px] [&_.ql-editor]:p-3 [&_.ql-editor]:text-sm [&_.ql-editor]:text-[var(--color-app-text-primary)] dark:[&_.ql-editor]:text-gray-300
        "
      >
        <ReactQuill
          value={field.value}
          onChange={handleChange}
          placeholder={placeholder}
          modules={modules}
          theme="snow"
          style={{ minHeight: height }}
          readOnly={disabled}
        />
      </div>
      {minLength && field.value.replace(/<[^>]+>/g, '').length < minLength && (
        <p className="mt-1 text-xs text-app-danger">Minimum {minLength} characters required</p>
      )}
    </FormFieldWrapper>
  );
};
export default RichTextInput;
