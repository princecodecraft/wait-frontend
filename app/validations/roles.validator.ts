import * as Yup from 'yup';

export type RoleFormValues = {
  name: string | null;
  displayName: string | null;
  priority: number | null;
  permissionIds: number[];
};

export const buildRoleSchema = () =>
  Yup.object({
    name: Yup.string().trim().max(255).required('Name is required'),
    displayName: Yup.string().trim().max(255).required('Display name is required'),
    priority: Yup.number().integer().min(0).max(999999).nullable().optional(),
    permissionIds: Yup.array().of(Yup.number().integer().min(1).required()).optional(),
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
