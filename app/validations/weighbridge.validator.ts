import * as Yup from 'yup';

export const buildWeighbridgeSchema = () => {
  return Yup.object().shape({
    vehicleEntryId: Yup.number().required('Vehicle entry is required').nullable(),
    wbStation: Yup.string().required('Weighbridge operator is required'),
    loadedWeight: Yup.number()
      .required('Gross weight is required')
      .min(0, 'Weight cannot be negative'),
    emptyVehicleWeight: Yup.number()
      .required('Tare weight is required')
      .min(0, 'Weight cannot be negative'),
  });
};
