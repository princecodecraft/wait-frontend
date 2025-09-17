import * as Yup from 'yup';

export const roleValidationSchema = Yup.object().shape({
  name: Yup.string().required('Role Key is required'),
  displayName: Yup.string().required('Display Name is required'),
  status: Yup.boolean().required('Role status is required'),
});

export const roleInitialValues = {
  name: '',
  displayName: '',
  status: true,
};
