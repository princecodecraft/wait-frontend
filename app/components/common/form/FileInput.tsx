'use client';
import { Upload, App } from 'antd';
import type { UploadFile, UploadProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useField } from 'formik';
import { useEffect, useState } from 'react';
import FormFieldWrapper from './FormFieldWrapper';
import { FileService, UploadSingleResponse } from '@/services/file-upload/file-upload.service';

interface FileInputProps {
  name: string;
  label: string;
  required?: boolean;
  accept?: string;
  multiple?: boolean;
  listType?: 'text' | 'picture' | 'picture-card';
  disabled?: boolean;
  isEditMode?: boolean;
  folder?: string;
}

const FileInput = ({
  name,
  label,
  required,
  accept,
  multiple = false,
  listType = 'picture-card',
  disabled,
  isEditMode = false,
  folder,
}: FileInputProps) => {
  const [field, meta, helpers] = useField<string[] | UploadFile[]>(name);
  const [fileList, setFileList] = useState<UploadFile[]>([]);

  useEffect(() => {
    const fetchUrls = async () => {
      if (
        isEditMode &&
        Array.isArray(field.value) &&
        field.value.length > 0 &&
        typeof field.value[0] === 'string'
      ) {
        const filesWithUrls: UploadFile[] = await Promise.all(
          (field.value as string[]).map(async (key, index) => {
            try {
              const url = await FileService.getFileUrl(key);
              return {
                uid: `${index}`,
                name: key.split('/').pop() || key,
                status: 'done',
                url,
                response: key,
              } as UploadFile;
            } catch (err) {
              console.error('Error fetching URL for key:', key, err);
              return {
                uid: `${index}`,
                name: key,
                status: 'error',
              } as UploadFile;
            }
          }),
        );
        setFileList(filesWithUrls);
      }
    };
    fetchUrls();
  }, [isEditMode, field.value]);

  const { message } = App.useApp();

  const handleUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    try {
      const uploadData: UploadSingleResponse = folder
        ? await FileService.uploadSingle(file, { folder })
        : await FileService.uploadSingle(file);
      const key = uploadData.key;
      const url = uploadData.url;

      const newFile: UploadFile = {
        uid: file.uid,
        name: file.name,
        status: 'done',
        url,
        response: key,
      };

      const updatedList = multiple ? [...fileList, newFile] : [newFile];
      setFileList(updatedList);
      helpers.setValue(updatedList.map(f => f.response));

      message.success(`${file.name} uploaded successfully`);
      onSuccess?.('ok');
    } catch (error) {
      console.error('Upload failed:', error);
      message.error(`${file.name} upload failed`);
      onError?.(error);
    }
  };

  const handleChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    // setFileList(newFileList);
    // const uploadedKeys = newFileList
    //   .filter((f) => f.status === 'done' && f.response)
    //   .map((f) => f.response as string);
    //   console.log('Uploaded Keys in handleChange:', newFileList);
    // helpers.setValue(uploadedKeys);
    // console.log('File List on Change:', newFileList);
  };

  const handleRemove = (file: UploadFile) => {
    const updatedList = fileList.filter(f => f.uid !== file.uid);
    setFileList(updatedList);
    // console.log('Updated List after removal:', updatedList);
    // helpers.setValue(updatedList.map((f) => f.response));
  };

  return (
    <FormFieldWrapper label={label} error={meta.error} touched={meta.touched} required={required}>
      <Upload
        customRequest={handleUpload}
        // onChange={handleChange}
        onRemove={handleRemove}
        fileList={fileList}
        accept={accept}
        multiple={multiple}
        listType={listType}
        disabled={disabled}
      >
        {!disabled && (
          <div className="dark:text-gray-400">
            <PlusOutlined />
            <div style={{ marginTop: 8 }}>Upload</div>
          </div>
        )}
      </Upload>
    </FormFieldWrapper>
  );
};

export default FileInput;
