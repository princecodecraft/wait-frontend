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
      name: 'warehouseId',
      label: 'Warehouse',
      type: 'select',
      placeholder: 'Select Warehouse',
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
      name: 'driverNumber',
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
      name: 'bagType',
      label: 'Bag Type (Weight)',
      type: 'select',
      placeholder: 'Select bag weight',
      options: [
        { label: '50 Kg', value: '50KG' },
        { label: '100 Kg', value: '100KG' },
        { label: 'Other', value: 'OTHER' },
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
    {
      name: 'mode',
      label: 'Entry Mode',
      type: 'readonly',
      colSpan: { xs: 24, sm: 8 },
    },
  ] as FormFieldConfig[],

  weighbridge: [
    {
      name: 'vehicleNumber', // Replaced visitId with vehicleNumber
      label: 'Vehicle Number',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'operationType',
      label: 'Operation Type',
      type: 'select',
      placeholder: 'Select Operation',
      rules: [{ required: true }],
      options: [
        { label: 'Loading', value: 'Loading' },
        { label: 'Unloading', value: 'Unloading' },
      ],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'loadedWeight', // Renamed from grossWeight
      label: 'Loaded Weight (Kg)',
      type: 'number',
      placeholder: '0.00',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'emptyVehicleWeight', // Renamed from emptyWeight
      label: 'Empty Vehicle Weight (Kg)',
      type: 'number',
      placeholder: '0.00',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'netWeight', // Renamed from netWeightAuto to simple netWeight (conceptually same)
      label: 'Net Weight (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 8 },
    },
    {
      name: 'wbStation',
      label: 'Weighbridge Station',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'slipNumber',
      label: 'Weighbridge Slip Number',
      type: 'input',
      placeholder: 'Enter Slip No. (Optional)',
      rules: [{ required: false }], // Made optional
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
      name: 'wbStation',
      label: 'Weighbridge Station (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'commodity',
      label: 'Commodity (Auto)',
      type: 'readonly',
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'finalQuantity',
      label: 'Final Quantity (Auto / Editable)',
      type: 'number',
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
      name: 'tareWeight',
      label: 'Tare Weight (Kg)',
      type: 'number',
      placeholder: '0.00',
      rules: [{ required: true }],
      colSpan: { xs: 24, sm: 12 },
    },
    {
      name: 'maxCapacity',
      label: 'Max Capacity (Kg)',
      type: 'number',
      placeholder: '0.00',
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
};
