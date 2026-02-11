import * as Yup from 'yup';

export interface VehicleFormValues {
  vehicleName: string | null;
  vehicleNumber: string | null; // e.g. "WB12AB3456"
  vehicleType: string | null; // e.g. "TRUCK", "TEMPO"
  capacity: number | string | null; // MT or bags
  driverName: string | null;
  driverPhone: string | null;
  isActive: boolean | null;
}

const num = Yup.number()
  .transform(v => (v === '' || v === null ? undefined : Number(v)))
  .typeError('Must be a number')
  .positive('Must be positive');

export const buildVehicleSchema = (allowedTypes?: string[]) =>
  Yup.object({
    vehicleName: Yup.string().required('Vehicle name is required').min(2).max(100),
    vehicleNumber: Yup.string()
      .required('Vehicle number is required')
      .matches(/^[A-Z0-9-]+$/, 'Only uppercase letters, numbers, and - allowed')
      .min(6)
      .max(20),
    vehicleType: allowedTypes?.length
      ? Yup.string()
          .required('Vehicle type is required')
          .oneOf(allowedTypes, 'Invalid vehicle type')
      : Yup.string().required('Vehicle type is required'),
    capacity: num.required('Capacity is required').max(1000000),
    driverName: Yup.string().nullable().min(2).max(100),
    driverPhone: Yup.string()
      .nullable()
      .matches(/^\d{10}$/, 'Driver phone must be 10 digits'),
    isActive: Yup.boolean().nullable(),
  });

// Basic vehicle form used in admin VehicleForm (truckNumber/model/tareWeight/etc.)
const nonNegativeNum = Yup.number()
  .transform(v => (v === '' || v === null ? undefined : Number(v)))
  .typeError('Must be number')
  .min(0);

export const buildVehicleBasicSchema = () =>
  Yup.object({
    truckNumber: Yup.string().trim().required('Truck Number is required').max(50, 'Max 50 chars'),
    vehicleImage: Yup.array().of(Yup.string().nullable()).max(1),
    numberPlateImage: Yup.array().of(Yup.string().nullable()).max(1),
    brandId: Yup.number().nullable().required('Brand is required'),
    modelId: Yup.number().nullable().required('Model is required'),
    make: Yup.string().nullable().max(100, 'Max 100 chars'),
    model: Yup.string().nullable().max(100, 'Max 100 chars'),
    tareWeight: nonNegativeNum.nullable(),
    maxCapacity: nonNegativeNum.nullable(),
    isInContract: Yup.boolean().nullable(),
    yearOfRegistration: Yup.number()
      .nullable()
      .min(1900, 'Invalid year')
      .max(new Date().getFullYear() + 1, 'Invalid year'),
    pollutionExpiryDate: Yup.string().nullable(),
    description: Yup.string().nullable(),
  });
