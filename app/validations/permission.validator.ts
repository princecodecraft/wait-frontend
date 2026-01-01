import * as Yup from 'yup';

export const PERMISSION_TYPES = [
  { label: 'Action (API/Business)', value: 'action' },
  { label: 'Route (Page/Navigation)', value: 'route' },
  { label: 'Field (Form/UI Field)', value: 'field' },
] as const;

export const PERMISSION_SCOPES = [
  { label: 'Own', value: 'own' },
  { label: 'All', value: 'all' },
] as const;

export type PermissionTypeValue = (typeof PERMISSION_TYPES)[number]['value'];
export type PermissionScopeValue = (typeof PERMISSION_SCOPES)[number]['value'];

export type PermissionFormValues = {
  type: PermissionTypeValue | null;
  subject: string | null;
  action: string | null;
  scope: PermissionScopeValue | null;
};

export const buildPermissionSchema = () =>
  Yup.object({
    type: Yup.string()
      .oneOf(PERMISSION_TYPES.map(x => x.value))
      .required('Type is required'),
    subject: Yup.string()
      .transform(v => (typeof v === 'string' ? v.trim().toLowerCase() : v))
      .matches(/^[a-z0-9._:-]+$/, 'Use only a-z, 0-9, dot, underscore, colon, dash')
      .min(2, 'Minimum 2 characters')
      .max(120, 'Maximum 120 characters')
      .required('Subject is required'),
    action: Yup.string()
      .transform(v => (typeof v === 'string' ? v.trim().toLowerCase() : v))
      .matches(/^[a-z]+$/, 'Use only letters a-z')
      .min(2, 'Minimum 2 characters')
      .max(60, 'Maximum 60 characters')
      .required('Action is required'),
    scope: Yup.string()
      .oneOf(PERMISSION_SCOPES.map(x => x.value))
      .nullable()
      .optional(),
  });

export const normalizePermissionToFormValues = (): PermissionFormValues => ({
  type: 'action',
  subject: null,
  action: null,
  scope: null,
});

export const buildPermissionPayload = (values: PermissionFormValues) => {
  const payload: any = {
    type: values.type,
    subject: values.subject,
    action: values.action,
  };
  if (values.scope) payload.scope = values.scope;
  return payload;
};

export const buildPermissionKeyPreview = (values: PermissionFormValues) => {
  const subject = (values.subject ?? '').trim().toLowerCase();
  const action = (values.action ?? '').trim().toLowerCase();
  const scope = values.scope ? String(values.scope).trim().toLowerCase() : '';
  if (!subject || !action) return '';
  return `${subject}:${action}${scope ? `:${scope}` : ''}`;
};
