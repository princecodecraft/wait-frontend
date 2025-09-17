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
}

const RichTextInput = ({ name, label, required, placeholder, height = 150 }: RichTextInputProps) => {
    const [field, meta, helpers] = useField(name);

    const modules = {
        toolbar: [
            ['bold', 'italic', 'underline'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['clean'],
        ],
    };

    return (
        <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
            <div
                className="
          rounded-md border border-gray-300 bg-white overflow-hidden
          [&_.ql-toolbar]:border-b [&_.ql-toolbar]:border-gray-300 [&_.ql-toolbar]:p-1
          [&_.ql-toolbar_button]:p-1 [&_.ql-toolbar_button]:mx-0.5
          [&_.ql-toolbar_svg]:w-4 [&_.ql-toolbar_svg]:h-4 [&_.ql-toolbar_svg]:stroke-gray-500
          [&_.ql-container]:border-0
          [&_.ql-editor]:p-3 [&_.ql-editor]:text-sm [&_.ql-editor]:min-h-[120px]
        "
            >
                <ReactQuill
                    value={field.value}
                    onChange={(val) => helpers.setValue(val)}
                    placeholder={placeholder}
                    modules={modules}
                    theme="snow"
                    style={{ minHeight: height }}
                />
            </div>
        </FormFieldWrapper>
    );
};

export default RichTextInput;
