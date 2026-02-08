'use client';

import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from 'antd';

import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { axiosClient } from '@/lib/http/axiosClient';
import { API_ENDPOINTS } from '@/lib/http/api-endpoints';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { PermissionService } from '@/services/permissions/permission.service';

export type UserFormMode = 'create' | 'update' | 'view';

interface Props {
  mode: UserFormMode;
  user?: any;
}

interface FormValues {
  fullName: string;
  email: string;
  username: string;
  mobile: string | null;
  roleIds: number[];
  permissionIds: number[];
  designation?: string;
}

const UserForm = ({ mode, user }: Props) => {
  const router = useRouter();
  const isView = mode === 'view';

  const [roles, setRoles] = useState<any[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [permissions, setPermissions] = useState<any[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  const initialValues: FormValues = useMemo(
    () => ({
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      username: user?.username ?? '',
      mobile: user?.mobile ?? null,
      roleIds: user?.roles?.map((r: any) => r.id) ?? [],
      permissionIds: user?.permissions?.map((p: any) => p.id) ?? [],
      designation: user?.designation ?? '',
    }),
    [user],
  );

  const validationSchema = useMemo(
    () =>
      Yup.object({
        fullName: Yup.string().required('Full name required').min(3),
        email: Yup.string().email().required('Email required'),
        username: Yup.string().required('Username required'),
        roleIds: Yup.array().of(Yup.number()).min(1, 'Select at least one role'),
        permissionIds: Yup.array().of(Yup.number()).min(1, 'Select at least one permission'),
        designation: Yup.string().optional(),
      }),
    [mode],
  );

  useEffect(() => {
    let mounted = true;

    (async () => {
      setLoadingRoles(true);
      try {
        const res = await axiosClient.get(API_ENDPOINTS.ROLES, {
          params: { page: 1, limit: 0 },
        });
        if (mounted) setRoles(res.data?.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        if (mounted) setLoadingRoles(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchPermissions = async () => {
      setLoadingPermissions(true);
      try {
        const res = await PermissionService.fetchList({
          limit: 1000,
          sortBy: 'id',
          sortDir: 'ASC',
        });
        if (mounted) {
          setPermissions(res.data);
        }
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        if (mounted) setLoadingPermissions(false);
      }
    };
    fetchPermissions();
    return () => {
      mounted = false;
    };
  }, []);

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      try {
        const payload: any = {
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          mobile: values.mobile,
          roleIds: values.roleIds,
          permissionIds: values.permissionIds,
          designation: values.designation,
        };

        if (mode === 'create') {
          payload.username = values.username.trim();
        }

        if (mode === 'create') {
          await axiosClient.post(API_ENDPOINTS.USERS, payload);
          toasts.success('User created successfully');
        }

        if (mode === 'update' && user?.id) {
          await axiosClient.patch(`${API_ENDPOINTS.USERS}/${user.id}`, payload);
          toasts.success('User updated successfully');
        }

        router.push('/admin/users');
      } catch (e) {
        handleApiError(e, toasts, { router });
      }
    },
  });

  const allowedPermissionIds = useMemo(() => {
    const selectedRoles = roles.filter(r => formik.values.roleIds.includes(r.id));

    return selectedRoles.flatMap(r => (r.permissions || []).map((p: any) => p.id));
  }, [formik.values.roleIds, roles]);
  useEffect(() => {
    const validPermissions = formik.values.permissionIds.filter(id =>
      allowedPermissionIds.includes(id),
    );

    if (validPermissions.length !== formik.values.permissionIds.length) {
      formik.setFieldValue('permissionIds', validPermissions);
    }
  }, [allowedPermissionIds]);

  return (
    <div className="app-form-surface">
      <FormikProvider value={formik}>
        <Form className="app-form-grid-2">
          <TextInput name="fullName" label="Full Name" disabled={isView} />
          <TextInput name="email" label="Email" disabled={isView} />
          <TextInput name="username" label="Username" disabled={mode !== 'create'} />
          <TextInput name="mobile" label="Mobile" disabled={isView} />
          <TextInput name="designation" label="Designation" disabled={isView} />

          <SelectInput
            name="roleIds"
            label="Roles"
            required
            disabled={isView || loadingRoles}
            options={roles.map(r => ({
              label: r.displayName,
              value: r.id,
            }))}
            placeholder="Select roles"
            allowClear
            isMulti
          />
          <SelectInput
            name="permissionIds"
            label="Permissions"
            required
            disabled={isView || loadingPermissions || formik.values.roleIds.length === 0}
            options={permissions
              .filter(p => allowedPermissionIds.includes(p.id))
              .map(p => ({
                label: p.displayName || p.permissionKey,
                value: p.id,
              }))}
            placeholder={
              formik.values.roleIds.length === 0 ? 'Select role first' : 'Select permissions'
            }
            allowClear
            isMulti
          />

          {mode !== 'view' && (
            <div className="app-form-actions md:col-span-2">
              <Button
                type="primary"
                htmlType="submit"
                loading={formik.isSubmitting}
                size="large"
                className="!border-none !bg-[var(--color-app-primary)] px-6 hover:!bg-[var(--color-app-secondary)]"
              >
                {mode === 'create' ? 'Create User' : 'Update User'}
              </Button>
            </div>
          )}
        </Form>
      </FormikProvider>
    </div>
  );
};

export default UserForm;
