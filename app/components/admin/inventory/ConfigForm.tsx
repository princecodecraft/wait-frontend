import React from 'react';
import { Form, Input, Select, InputNumber, Upload, Button, Row, Col, Radio } from 'antd';
import { Upload as UploadIcon } from 'lucide-react';
import { FormFieldConfig } from './inventoryLogsConfig';

interface ConfigFormProps {
  form: any;
  config: FormFieldConfig[];
  onFinish: (values: any) => void;
  initialValues?: any;
  submitButtonText?: string;
  submitButtonProps?: any;
  extra?: React.ReactNode;
}

const { Option } = Select;
const { TextArea } = Input;

export const ConfigForm: React.FC<ConfigFormProps> = ({
  form,
  config,
  onFinish,
  initialValues,
  submitButtonText = 'Save',
  submitButtonProps = {},
  extra,
}) => {
  const { className: submitButtonClassName, ...restSubmitButtonProps } = submitButtonProps;
  const isDangerButton = Boolean(restSubmitButtonProps?.danger);
  const submitButtonBaseClass = isDangerButton
    ? '!border-none !bg-[var(--color-app-status-danger)] px-8 hover:!bg-[#b91c1c]'
    : '!border-none !bg-[var(--color-app-primary)] px-8 hover:!bg-[var(--color-app-secondary)]';

  const renderField = (field: FormFieldConfig) => {
    const commonProps = {
      placeholder: field.placeholder,
      size: 'large' as const,
      ...field.props,
    };

    switch (field.type) {
      case 'input':
        return <Input {...commonProps} />;
      case 'select':
        return (
          <Select {...commonProps}>
            {field.options?.map(opt => (
              <Option key={opt.value} value={opt.value}>
                {opt.label}
              </Option>
            ))}
          </Select>
        );
      case 'number':
        return <InputNumber {...commonProps} className="w-full" step={0.01} />;
      case 'textarea':
        return <TextArea {...commonProps} rows={3} />;
      case 'upload':
        return (
          <Upload listType="picture" maxCount={1} beforeUpload={() => false} {...field.props}>
            <Button
              icon={<UploadIcon className="w-4 h-4 mr-2" />}
              className="w-full h-10 flex items-center justify-center rounded-lg"
            >
              Click to Upload
            </Button>
          </Upload>
        );
      case 'radio':
        return (
          <Radio.Group {...commonProps}>
            {field.options?.map(opt => (
              <Radio key={opt.value} value={opt.value}>
                {opt.label}
              </Radio>
            ))}
          </Radio.Group>
        );
      case 'readonly':
        return (
          <Input
            {...commonProps}
            disabled
            className="!border-app-default !bg-app-elevated !text-app-muted dark:!border-gray-700 dark:!bg-gray-800 dark:!text-gray-400"
          />
        );
      case 'date-range':
        // Note: For simplicity, ignoring RangePicker specialized props for now
        return <Input {...commonProps} placeholder="Select Date Range (Mock)" />;
      default:
        return <Input {...commonProps} />;
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={initialValues}
      className="[&_.ant-form-item-label>label]:!text-[var(--color-app-text-primary)] dark:[&_.ant-form-item-label>label]:!text-gray-300 [&_.ant-form-item-label>label]:!font-medium"
    >
      <Row gutter={20}>
        {config.map(field => (
          <Col key={field.name} {...(field.colSpan || { xs: 24 })}>
            <Form.Item
              name={field.name}
              label={field.label}
              rules={field.rules}
              valuePropName={field.type === 'upload' ? 'fileList' : undefined}
              getValueFromEvent={field.type === 'upload' ? (e: any) => e.fileList : undefined}
            >
              {renderField(field)}
            </Form.Item>
          </Col>
        ))}
      </Row>
      <div className="app-form-actions">
        {extra}
        <Button
          type="primary"
          htmlType="submit"
          size="large"
          className={`${submitButtonBaseClass} ${submitButtonClassName || ''}`}
          {...restSubmitButtonProps}
        >
          {submitButtonText}
        </Button>
      </div>
    </Form>
  );
};
