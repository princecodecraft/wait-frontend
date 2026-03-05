import { Rule } from 'antd/es/form';

export type FieldType =
  | 'input'
  | 'select'
  | 'number'
  | 'textarea'
  | 'upload'
  | 'date-range'
  | 'readonly'
  | 'radio';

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
      name: 'warehouseId',
      label: 'Warehouse',
      type: 'select',
      placeholder: 'Select Warehouse',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'gateId',
      label: 'Gate',
      type: 'select',
      placeholder: 'Select Gate',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'challanNo',
      label: 'Challan / DO / PO No',
      type: 'input',
      placeholder: 'Enter reference number',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'vehicleNumber',
      label: 'Vehicle Number',
      type: 'select',
      placeholder: 'Select Vehicle Number',
      rules: [{ required: true }],
      props: { showSearch: true, optionFilterProp: 'children' },
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'driverName',
      label: 'Driver Name',
      type: 'input',
      placeholder: 'Enter driver name',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'driverMobile',
      label: 'Driver Number',
      type: 'input',
      placeholder: 'Enter 10-digit mobile',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'transporter',
      label: 'Transporter Name',
      type: 'input',
      placeholder: 'Enter transporter name',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'visitType',
      label: 'Visit Type',
      type: 'select',
      placeholder: 'Select type',
      options: [
        { label: 'Inward', value: 'INWARD' },
        { label: 'Outward', value: 'OUTWARD' },
        { label: 'Transfer', value: 'TRANSFER' },
      ],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'commodity',
      label: 'Commodity',
      type: 'select',
      placeholder: 'Select commodity',
      options: [
        { label: 'Rice', value: 'RICE' },
        { label: 'Wheat', value: 'WHEAT' },
        { label: 'Paddy', value: 'PADDY' },
      ],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'expectedBags',
      label: 'Expected Bags',
      type: 'number',
      placeholder: '0',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'entryTime',
      label: 'Entry Time (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 8 },
    },
  ] as FormFieldConfig[],

  gateOut: [
    {
      name: 'visitId',
      label: 'Visit ID',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'vehNo',
      label: 'Vehicle Number (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'exitGateId',
      label: 'Exit Gate',
      type: 'select',
      placeholder: 'Select Exit Gate',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'finalQuantity',
      label: 'Final Quantity (Bags)',
      type: 'number',
      placeholder: 'Enter actual bags moved',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'exitTime',
      label: 'Exit Time',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'remarks',
      label: 'Remarks',
      type: 'textarea',
      placeholder: 'Enter exit remarks...',
      colSpan: { xs: 24 },
    },
  ] as FormFieldConfig[],

  vehicleDetails: [
    {
      name: 'make',
      label: 'Make',
      type: 'input',
      placeholder: 'e.g. Tata, Ashok Leyland',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'model',
      label: 'Model',
      type: 'input',
      placeholder: 'e.g. Signa 4018',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'yearOfRegistration',
      label: 'Registration Year',
      type: 'number',
      placeholder: 'YYYY',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'pollutionExpiryDate',
      label: 'Pollution Expiry Date',
      type: 'input',
      placeholder: 'YYYY-MM-DD',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'description',
      label: 'Description / Notes',
      type: 'textarea',
      placeholder: 'Additional vehicle details...',
      colSpan: { xs: 24 },
    },
  ] as FormFieldConfig[],
  operations: [
    {
      name: 'visitId',
      label: 'Visit ID',
      type: 'select',
      placeholder: 'Select Visit ID',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'operationType',
      label: 'Operation Type',
      type: 'select',
      placeholder: 'Select Operation',
      options: [
        { label: 'Loading', value: 'LOADING' },
        { label: 'Unloading', value: 'UNLOADING' },
        { label: 'Placing', value: 'PLACING' },
      ],
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'commodity',
      label: 'Commodity',
      type: 'select',
      placeholder: 'Select commodity',
      options: [
        { label: 'Rice', value: 'RICE' },
        { label: 'Wheat', value: 'WHEAT' },
        { label: 'Paddy', value: 'PADDY' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'bagsMoved',
      label: 'Bags Moved',
      type: 'number',
      placeholder: 'Enter quantity',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'workerName',
      label: 'Worker Name',
      type: 'input',
      placeholder: 'Enter name',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'supervisorName',
      label: 'Supervisor Name',
      type: 'input',
      placeholder: 'Enter name',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'remarks',
      label: 'Remarks',
      type: 'textarea',
      placeholder: 'Enter remarks...',
      colSpan: { xs: 24 },
    },
  ] as FormFieldConfig[],
};
