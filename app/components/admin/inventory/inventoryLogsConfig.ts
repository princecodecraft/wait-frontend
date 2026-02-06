import { Rule } from 'antd/es/form';

export type FieldType =
  | 'input'
  | 'select'
  | 'number'
  | 'textarea'
  | 'upload'
  | 'date-range'
  | 'readonly';

export interface FormFieldConfig {
  name: string;
  label: string;
  type: FieldType;
  placeholder?: string;
  rules?: Rule[];
  options?: { label: string; value: any }[];
  props?: any;
  colSpan?: { xs: number; sm: number };
}

export const inventoryLogsConfig = {
  gateIn: [
    {
      name: 'vehicleNumber',
      label: 'Vehicle Number',
      type: 'input',
      placeholder: 'WB 23 A 1234',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'visitType',
      label: 'Visit Type',
      type: 'select',
      placeholder: 'Select type',
      rules: [{ required: true }],
      options: [
        { label: 'Inbound', value: 'Inbound' },
        { label: 'Outbound', value: 'Outbound' },
        { label: 'Transfer', value: 'Transfer' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'transporter',
      label: 'Transporter Name',
      type: 'input',
      placeholder: 'Enter transporter',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'driver',
      label: 'Driver Name',
      type: 'input',
      placeholder: 'Enter driver name',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'driverMobile',
      label: 'Driver Mobile',
      type: 'input',
      placeholder: 'Enter 10-digit mobile',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'challanNo',
      label: 'Challan / DO / PO No',
      type: 'input',
      placeholder: 'Enter reference number',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'commodity',
      label: 'Commodity',
      type: 'select',
      placeholder: 'Select commodity',
      rules: [{ required: true }],
      options: [
        { label: 'Rice', value: 'Rice' },
        { label: 'Wheat', value: 'Wheat' },
        { label: 'Paddy', value: 'Paddy' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'bagType',
      label: 'Bag Type',
      type: 'select',
      placeholder: 'Select bag type',
      options: [
        { label: '50kg', value: '50kg' },
        { label: '100kg', value: '100kg' },
        { label: 'Bulk', value: 'Bulk' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'qty',
      label: 'Expected Quantity (Bags / MT)',
      type: 'input',
      placeholder: 'Enter expected quantity',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'entryTime',
      label: 'Entry Time (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    { name: 'gateId', label: 'Gate ID (Auto)', type: 'readonly', colSpan: { xs: 24, sm: 12 } },
    {
      name: 'operatorId',
      label: 'Operator ID (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
  ] as FormFieldConfig[],

  weighbridge: [
    { name: 'visitId', label: 'Visit ID (Auto)', type: 'readonly', colSpan: { xs: 24, sm: 12 } },
    { name: 'weighbridgeId', label: 'WB Station', type: 'readonly', colSpan: { xs: 24, sm: 12 } },
    {
      name: 'grossWeight',
      label: 'Gross Weight',
      type: 'number',
      placeholder: '0.00',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'tareWeight',
      label: 'Tare Weight',
      type: 'number',
      placeholder: '0.00',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'netWeightAuto',
      label: 'Net Weight (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'slipNo',
      label: 'Weighbridge Slip Number',
      type: 'input',
      placeholder: 'Enter Slip No.',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    { name: 'upload', label: 'Upload Slip / Photo', type: 'upload', colSpan: { xs: 24, sm: 12 } },
  ] as FormFieldConfig[],

  gateOut: [
    {
      name: 'visitId',
      label: 'Visit ID',
      type: 'input',
      placeholder: 'Enter Visit ID',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'vehNo',
      label: 'Vehicle Number (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    { name: 'exitTime', label: 'Exit Time (Auto)', type: 'readonly', colSpan: { xs: 24, sm: 12 } },
    {
      name: 'finalQty',
      label: 'Final Quantity (Auto / Editable)',
      type: 'input',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'remarks',
      label: 'Remarks',
      type: 'textarea',
      placeholder: 'Add any exit remarks...',
      colSpan: { xs: 24 },
    },
    {
      name: 'exitUpload',
      label: 'Upload Exit Slip / Photo',
      type: 'upload',
      colSpan: { xs: 24, sm: 12 },
    },
  ] as FormFieldConfig[],

  operations: [
    {
      name: 'visitId',
      label: 'Visit ID',
      type: 'input',
      placeholder: 'Enter Visit ID',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'vehNo',
      label: 'Vehicle Number (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'type',
      label: 'Operation Type',
      type: 'select',
      placeholder: 'Select type',
      rules: [{ required: true }],
      options: [
        { label: 'Loading', value: 'load' },
        { label: 'Unloading', value: 'unload' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    { name: 'commodity', label: 'Commodity (Auto)', type: 'readonly', colSpan: { xs: 24, sm: 12 } },
    {
      name: 'actualQty',
      label: 'Actual Quantity (Bags / MT)',
      type: 'input',
      placeholder: 'Enter actual quantity',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'stack',
      label: 'Stack / Lot / Location',
      type: 'input',
      placeholder: 'Enter location',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'supervisor',
      label: 'Supervisor Name / ID',
      type: 'input',
      placeholder: 'Enter supervisor',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'timing',
      label: 'Timing (Start & End)',
      type: 'date-range',
      colSpan: { xs: 24, sm: 12 },
    },
    { name: 'upload', label: 'Upload Photo (Optional)', type: 'upload', colSpan: { xs: 24 } },
  ] as FormFieldConfig[],
};
