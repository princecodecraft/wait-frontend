'use client';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { Button, Spin, Tag } from 'antd';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';
import { handleApiError } from '@/lib/http/handleApiError';
import PageBreadCrumb from '@/components/common/PageBreadCrumb';
import { WarehouseConfigService } from '@/services/warehouse/warehouse-config.service';
import { WarehouseService } from '@/services/warehouse/warehouse.service';

interface Props {
  mode: 'create' | 'update' | 'view';
  id?: string | number;
}

const validationSchema = Yup.object().shape({
  warehouseId: Yup.number().required('Warehouse is required'),
  dbHost: Yup.string().required('Host is required'),
  dbPort: Yup.number().required('Port is required'),
  dbName: Yup.string().required('DB Name is required'),
  dbUsername: Yup.string().required('Username is required'),
  dbPassword: Yup.string().when('mode', {
    is: (mode: string) => mode === 'create',
    then: schema => schema.required('Password is required'), // Only required on create
    otherwise: schema => schema.optional(),
  }),
});

const WarehouseConfigForm = ({ mode, id }: Props) => {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [warehouses, setWarehouses] = useState<any[]>([]);
  const [initialValues, setInitialValues] = useState({
    warehouseId: null,
    dbHost: '',
    dbPort: 5432,
    dbName: '',
    dbUsername: '',
    dbPassword: '',
  });

  const isView = mode === 'view';

  useEffect(() => {
    // Fetch Warehouses for dropdown
    const fetchWarehouses = async () => {
      try {
        const res = await WarehouseService.fetchList({ limit: 100 }); // Fetch enough
        setWarehouses(res.data);
      } catch (e) {
        handleApiError(e, toasts);
      }
    };
    fetchWarehouses();
  }, []);

  useEffect(() => {
    if ((mode === 'update' || mode === 'view') && id) {
      const fetchData = async () => {
        setLoading(true);
        try {
          const data = await WarehouseConfigService.fetchById(id);
          setInitialValues({
            warehouseId: data.warehouseId as any,
            dbHost: data.dbHost,
            dbPort: data.dbPort,
            dbName: data.dbName,
            dbUsername: data.dbUsername,
            dbPassword: '', // Don't show password
          });
        } catch (e) {
          handleApiError(e, toasts);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [mode, id]);

  const formik = useFormik({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      setLoading(true);
      try {
        if (mode === 'create') {
          await WarehouseConfigService.create(values as any);
          toasts.success('Configuration created successfully');
          router.push('/admin/warehouse-config');
        } else if (mode === 'update' && id) {
          // Only send password if changed (not empty)
          const payload: any = { ...values };
          if (!payload.dbPassword) delete payload.dbPassword;

          await WarehouseConfigService.update(id, payload);
          toasts.success('Configuration updated successfully');
          router.push('/admin/warehouse-config');
        }
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        setLoading(false);
      }
    },
  });

  const warehouseOptions = useMemo(
    () =>
      warehouses.map(w => ({
        label: `${w.warehouseName} (${w.warehouseCode || 'No Code'})`,
        value: w.id,
      })),
    [warehouses],
  );

  return (
    <>
      <PageBreadCrumb
        pageTitle={
          mode === 'create'
            ? 'Add Warehouse Config'
            : mode === 'update'
              ? 'Edit Config'
              : 'View Config'
        }
        breadcrumbs={[
          { label: 'Admin', href: '/admin' },
          { label: 'Warehouse Config', href: '/admin/warehouse-config' },
        ]}
      />
      <div className="w-full bg-white rounded-xl p-6 shadow-sm">
        <Spin spinning={loading}>
          <FormikProvider value={formik}>
            <Form>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SelectInput
                  name="warehouseId"
                  label="Warehouse"
                  options={warehouseOptions}
                  required
                  disabled={isView || mode === 'update'} // Usually can't change warehouse once set? Or allow it.
                />
                <TextInput
                  name="dbHost"
                  label="DB Host"
                  placeholder="127.0.0.1"
                  required
                  disabled={isView}
                />
                <TextInput name="dbPort" label="DB Port" type="number" required disabled={isView} />
                <TextInput
                  name="dbName"
                  label="DB Name"
                  placeholder="warehouse_db"
                  required
                  disabled={isView}
                />
                <TextInput name="dbUsername" label="DB Username" required disabled={isView} />
                {!isView && (
                  <TextInput
                    name="dbPassword"
                    label="DB Password"
                    type="password"
                    placeholder={mode === 'update' ? 'Leave blank to keep current' : ''}
                    required={mode === 'create'}
                    disabled={isView}
                  />
                )}
              </div>

              <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-gray-100">
                <Button onClick={() => router.back()}>Cancel</Button>
                {!isView && (
                  <Button
                    type="primary"
                    htmlType="submit"
                    loading={loading}
                    className="!bg-secondary hover:!bg-primary !border-none"
                  >
                    {mode === 'create' ? 'Create' : 'Update'}
                  </Button>
                )}
                {isView && (
                  <Button
                    type="primary"
                    onClick={() => router.push(`/admin/warehouse-config/form/${id}`)}
                  >
                    Edit
                  </Button>
                )}
              </div>
            </Form>
          </FormikProvider>
        </Spin>
      </div>
    </>
  );
};

export default WarehouseConfigForm;
