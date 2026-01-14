/* eslint-disable */
'use client';
import { useFormik } from 'formik';
import { FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CameraDeviceService,
  CreateCameraDevicePayload,
  UpdateCameraDevicePayload,
} from '@/services/cameras/camera.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service'; // NEW
import { CameraDevice, DEVICE_TYPES } from '@/types/camera.types';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { DEVICE_TYPE_CONFIG_FIELDS } from '@/types/camera.types';
import NvrConnectModal from './NvrConnectModal';
import dataCamera from '@/../dataCamera.json';

type Mode = 'create' | 'update';

interface Props {
  mode: Mode;
  device?: CameraDevice | null;
}

type CameraCreateMode = 'manual' | 'nvr';

interface FormValues {
  deviceName: string | null;
  deviceCode: string | null;
  deviceType: string | null;
  warehouseId: number | null;
  location: string | null;
  firmwareVersion: string | null;
  ipAddress: string | null;
  description: string | null;
  config: { [key: string]: any };
} // REMOVED isActive

interface NvrCamera {
  camera_name: string;
  token: string;
  rtsp: string;
  port: string;
  channel: string;
  manufacturer: string;
  model: string;
  firmware: string;
}

const CameraForm = ({ mode, device }: Props) => {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]); // NEW
  const [warehousesLoading, setWarehousesLoading] = useState(false); // NEW
  const [cameraMode, setCameraMode] = useState<CameraCreateMode>('manual');
  const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);

  const initialValues: FormValues = useMemo(
    () => ({
      deviceName: device?.deviceName ?? null,
      deviceCode: device?.deviceCode ?? null,
      deviceType: device?.deviceType ?? null,
      warehouseId: device?.warehouseId ?? null,
      location: device?.location ?? null,
      description: device?.description ?? null,
      firmwareVersion: device?.firmwareVersion ?? null,
      ipAddress: device?.ipAddress ?? null,
      config: device?.config ?? {},
    }),
    [device],
  );

  // Fetch warehouses (limit 0 => all)
  useState; // NO-OP to keep ordering
  useMemo; // NO-OP to keep ordering
  // NEW useEffect
  useEffect(() => {
    let mounted = true;
    (async () => {
      setWarehousesLoading(true);
      try {
        const res = await WarehouseService.fetchList({ page: 1, limit: 0 });
        if (mounted) setWarehouses(res.data || []);
      } catch (e) {
        handleApiError(e, toasts);
      } finally {
        if (mounted) setWarehousesLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  // STRICT validation
  const validationSchema = useMemo(() => {
    const ipv4Regex = /^(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?:\.|$)){4}$/;
    return Yup.object({
      warehouseId: Yup.number()
        .typeError('Warehouse is required')
        .required('Warehouse is required')
        .positive('Invalid warehouse'),
      deviceType: Yup.string()
        .required('Device Type is required')
        .oneOf(
          DEVICE_TYPES.map(d => d.value),
          'Invalid device type',
        ),
      deviceName: Yup.string()
        .trim()
        .required('Device Name is required')
        .min(3, 'Min 3 chars')
        .max(150, 'Max 150 chars')
        .matches(/^[A-Za-z0-9 _\-]+$/, 'Only letters, numbers, space, _ and - allowed'),
      deviceCode: Yup.string()
        .trim()
        .required('Device Code is required')
        .min(3, 'Min 3 chars')
        .max(50, 'Max 50 chars')
        .matches(/^[A-Z0-9\-]+$/, 'Uppercase letters, numbers, - only'),
      location: Yup.string().trim().nullable().max(200, 'Max 200 chars'),
      firmwareVersion: Yup.string().trim().nullable().max(50, 'Max 50 chars'),
      ipAddress: Yup.string()
        .trim()
        .nullable()
        .test('ip', 'Invalid IPv4 address', v => !v || ipv4Regex.test(v)),
      description: Yup.string().trim().nullable().max(1000, 'Max 1000 chars'),
      config: Yup.lazy((_, ctx) => {
        const deviceType = (ctx.parent as any)?.deviceType as string | undefined;
        const defs = deviceType
          ? DEVICE_TYPE_CONFIG_FIELDS[deviceType as keyof typeof DEVICE_TYPE_CONFIG_FIELDS] || []
          : [];
        if (!defs.length) return Yup.object();
        const shape: Record<string, any> = {};
        defs.forEach(f => {
          let rule: any;
          if (f.type === 'number') {
            rule = Yup.number().typeError(`${f.label} must be a number`);
            if ((f as any).min !== undefined) rule = rule.min((f as any).min);
            if ((f as any).max !== undefined) rule = rule.max((f as any).max);
            rule = f.required ? rule.required(`${f.label} is required`) : rule.nullable();
          } else if (f.type === 'select') {
            const opts = (f.options || []).map(o => o.value);
            rule = Yup.string();
            if (opts.length)
              rule = rule.oneOf(opts, `${f.label} must be one of: ${opts.join(', ')}`);
            rule = f.required ? rule.required(`${f.label} is required`) : rule.nullable();
          } else {
            rule = f.required
              ? Yup.string().required(`${f.label} is required`)
              : Yup.string().nullable();
          }
          shape[f.key] = rule;
        });
        return Yup.object().shape(shape);
      }),
    });
  }, []);

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      try {
        const payload: CreateCameraDevicePayload | UpdateCameraDevicePayload = {
          deviceName: values.deviceName?.trim() || '',
          deviceCode: values.deviceCode?.trim() || '',
          deviceType: values.deviceType || '',
          warehouseId: values.warehouseId || null,
          location: values.location?.trim() || null,
          firmwareVersion: values.firmwareVersion?.trim() || null,
          ipAddress: values.ipAddress?.trim() || null,
          description: values.description?.trim() || null,
          config: values.config || {},
          isActive: device?.isActive ?? true, // Always send (field removed from UI)
        };
        if (mode === 'create') {
          await CameraDeviceService.create(payload as CreateCameraDevicePayload);
          toasts.success('Camera device created successfully');
        } else if (mode === 'update' && device?.id) {
          await CameraDeviceService.update(device.id, payload as UpdateCameraDevicePayload);
          toasts.success('Camera device updated successfully');
        }
        router.push('/admin/cameras');
      } catch (error: any) {
        handleApiError(error, toasts, { router, redirectOnAuth: true });
      }
    },
  });

  const isDisabled = mode === 'update' && !isEditMode;
  const isPrereqMet = !!formik.values.warehouseId && !!formik.values.deviceType;

  const toggleEdit = () => {
    if (mode !== 'update') return;
    setIsEditMode(prev => {
      const next = !prev;
      if (!next) formik.resetForm();
      return next;
    });
  };

  return (
    <div className="space-y-6 bg-white rounded-md p-6 border border-gray-200">
      <FormikProvider value={formik}>
        <Form
          onSubmit={e => {
            e.preventDefault();
            formik.handleSubmit();
          }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {/* FIRST ROW: Warehouse + Device Type */}
          <SelectInput
            label="Warehouse"
            name="warehouseId"
            required
            options={warehouses.map(w => ({ label: w.warehouseName, value: w.id })) as any}
            disabled={isDisabled || formik.isSubmitting}
            searchEnabled
            placeholder={warehousesLoading ? 'Loading...' : 'Select warehouse'}
          />
          <SelectInput
            label="Device Type"
            name="deviceType"
            required
            options={DEVICE_TYPES}
            disabled={isDisabled || formik.isSubmitting}
            searchEnabled
            placeholder="Select device type"
          />
          {formik.values.deviceType === 'camera' && (
            <div className="md:col-span-2 flex justify-end">
              <Button
                type="dashed"
                onClick={() => {
                  setCameraMode('nvr');
                  setIsNvrModalOpen(true);
                }}
              >
                Fetch Cameras from NVR
              </Button>
            </div>
          )}

          {/* OTHER FIELDS gated */}
          <TextInput
            label="Device Name"
            name="deviceName"
            required
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />
          <TextInput
            label="Device Code"
            name="deviceCode"
            required
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />

          <div className="md:col-span-2">
            {isPrereqMet && cameraMode === 'manual' ? (
              <div className="space-y-4 mt-6 p-4 border border-gray-300 rounded-lg bg-gray-50">
                <h3 className="font-semibold text-lg">
                  Configuration for {formik.values.deviceType?.toUpperCase()}
                </h3>
                {DEVICE_TYPE_CONFIG_FIELDS[formik.values.deviceType || '']?.map(field => (
                  <div key={field.key}>
                    {field.type === 'select' ? (
                      <SelectInput
                        name={`config.${field.key}`}
                        label={field.label}
                        required={field.required}
                        options={field.options || []}
                        disabled={isDisabled || formik.isSubmitting}
                      />
                    ) : (
                      <TextInput
                        name={`config.${field.key}`}
                        label={field.label}
                        type={field.type === 'number' ? 'number' : 'text'}
                        required={field.required}
                        placeholder={field.placeholder}
                        disabled={isDisabled || formik.isSubmitting}
                      />
                    )}
                  </div>
                )) || <p className="text-gray-500">No additional configuration needed.</p>}
              </div>
            ) : (
              <div className="md:col-span-2 p-6 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-amber-800 font-medium">
                  Select <strong>Warehouse</strong> and <strong>Device Type</strong> to proceed.
                </p>
              </div>
            )}
          </div>

          <TextInput
            label="Location"
            name="location"
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />
          <TextInput
            label="Firmware Version"
            name="firmwareVersion"
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />
          <TextInput
            label="IP Address"
            name="ipAddress"
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />
          <TextAreaInput
            label="Description"
            name="description"
            rows={4}
            disabled={isDisabled || formik.isSubmitting || !isPrereqMet}
          />

          {/* REMOVED Active Switch */}

          <div className="md:col-span-2 flex justify-end gap-3 pt-4">
            {mode === 'update' && (
              <Button type="default" onClick={toggleEdit} disabled={formik.isSubmitting}>
                {isEditMode ? 'Cancel' : 'Edit'}
              </Button>
            )}
            <Button
              type="primary"
              htmlType="submit"
              loading={formik.isSubmitting}
              disabled={isDisabled || !formik.isValid || !isPrereqMet}
            >
              {mode === 'create' ? 'Create Device' : 'Save Changes'}
            </Button>
          </div>
        </Form>
      </FormikProvider>
      <NvrConnectModal
        open={isNvrModalOpen}
        onClose={() => setIsNvrModalOpen(false)}
        onBulkAdd={payload => {
          console.log('FINAL BULK PAYLOAD 👉', payload);
          // 🔜 backend bulk API yahan call hogi
        }}
      />
    </div>
  );
};

export default CameraForm;
