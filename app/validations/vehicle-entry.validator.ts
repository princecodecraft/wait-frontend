import * as Yup from 'yup';

export const buildVehicleEntrySchema = () => {
  return Yup.object({
    challanNo: Yup.string().required('Challan number is required'),
    vehicleId: Yup.number().required('Vehicle is required').nullable(),
    driverName: Yup.string().required('Driver name is required'),
    driverMobile: Yup.string()
      .required('Driver mobile is required')
      .matches(/^[0-9]{10}$/, 'Mobile number must be 10 digits'),
    transporterName: Yup.string().required('Transporter name is required'),
    materialName: Yup.string().required('Material name is required'),
    warehouseId: Yup.number().required('Warehouse is required').nullable(),
    shedId: Yup.number().required('Shed is required').nullable(),
    chamberId: Yup.number().nullable(),
    sectionId: Yup.number().nullable(),
    entryGateId: Yup.number().required('Entry gate is required').nullable(),
    entryTime: Yup.string().required('Entry time is required'),
  });
};
