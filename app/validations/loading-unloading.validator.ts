import * as Yup from 'yup';

export const buildLoadingUnloadingSchema = () => {
  return Yup.object().shape({
    vehicleEntryId: Yup.number().required('Entry ID is required').nullable(),
    visitId: Yup.string().required('Visit ID is required'),
    operationType: Yup.string().required('Operation type is required'),
    warehouseId: Yup.number().required('Warehouse is required').nullable(),
    shedId: Yup.number().required('Shed is required').nullable(),
    sectionId: Yup.number().required('Section is required').nullable(),
    material: Yup.string().required('Material is required'),
    boraCount: Yup.number().required('Bora Count is required').min(1, 'Must move at least 1 bora'),
    weightPerBora: Yup.number()
      .required('Weight Per Bora is required')
      .min(1, 'Weight must be positive'),
    operatorName: Yup.string().required('Operator name is required'),
    operationTime: Yup.string().required('Operation time is required'),
    remarks: Yup.string().nullable(),
  });
};
