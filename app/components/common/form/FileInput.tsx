'use client';
import { Upload } from 'antd';
import type { UploadProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useField } from 'formik';
import FormFieldWrapper from './FormFieldWrapper';

interface FileInputProps {
    name: string;
    label: string;
    required?: boolean;
    accept?: string;
    multiple?: boolean;
    listType?: 'text' | 'picture' | 'picture-card';
    disabled?: boolean;
}

const FileInput = ({
    name,
    label,
    required,
    accept,
    multiple = false,
    listType = 'picture-card',
    disabled,
}: FileInputProps) => {
    const [field, meta, helpers] = useField(name);

    const handleChange: UploadProps['onChange'] = ({ fileList }) => {
        helpers.setValue(fileList);
    };

    return (
        <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
            <Upload
                name={field.name}
                fileList={field.value || []}
                onChange={handleChange}
                accept={accept}
                multiple={multiple}
                listType={listType}
                disabled={disabled}
                beforeUpload={() => false}
            >
                <div>
                    <PlusOutlined />
                    <div style={{ marginTop: 8 }}>Upload</div>
                </div>
            </Upload>
        </FormFieldWrapper>
    );
};

export default FileInput;
