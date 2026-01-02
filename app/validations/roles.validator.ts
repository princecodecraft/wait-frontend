import * as Yup from 'yup';

export type RoleFormValues = {
  name: string | null;
  displayName: string | null;
  priority: number | null;
  permissionIds: number[];
};

export const buildRoleSchema = () =>
  Yup.object({
    name: Yup.string()
      .transform(v => (typeof v === 'string' ? v.toLowerCase() : v))
      .trim()
      .required('Please enter a role name')
      .max(50, 'Role name cannot be longer than 50 characters')
      .matches(
        /^[a-z0-9-]+$/,
        'Role name can contain only lowercase letters, numbers, and hyphens (-)'
      ),

    displayName: Yup.string()
      .trim()
      .required('Please enter a display name')
      .max(255, 'Display name cannot be longer than 255 characters'),

    priority: Yup.number()
      .typeError('Priority must be a valid number')
      .integer('Priority must be a whole number')
      .min(0, 'Priority cannot be less than 0')
      .max(999999, 'Priority cannot be greater than 999999')
      .nullable()
      .optional(),

    permissionIds: Yup.array()
      .of(
        Yup.number()
          .integer()
          .min(1, 'Invalid permission selected')
          .required()
      )
      .optional(),
  });

export const normalizeRoleToFormValues = (role?: any | null): RoleFormValues => ({
  name: role?.name ?? null,
  displayName: role?.displayName ?? null,
  priority: role?.priority ?? null,
  permissionIds: Array.isArray(role?.permissions)
    ? role.permissions.map((p: any) => p?.id).filter(Boolean)
    : Array.isArray(role?.permissionIds)
      ? role.permissionIds.filter(Boolean)
      : [],
});

export const buildRolePayload = (values: RoleFormValues) => ({
  name: values.name,
  displayName: values.displayName,
  priority: values.priority ?? undefined,
  permissionIds: values.permissionIds ?? [],
});
