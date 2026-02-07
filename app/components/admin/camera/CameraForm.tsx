'use client';

import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  CameraDeviceService,
  CreateCameraDevicePayload,
  UpdateCameraDevicePayload,
} from '@/services/cameras/camera.service';
import { WarehouseService, Warehouse } from '@/services/warehouse/warehouse.service';
import { CameraDevice, DEVICE_TYPES } from '@/types/camera.types';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import { Button } from 'antd';
import { handleApiError } from '@/lib/http/handleApiError';
import { toasts } from '@/hooks/useToast';
import { DEVICE_TYPE_CONFIG_FIELDS } from '@/types/camera.types';
import NvrConnectModal from './NvrConnectModal';

type Mode = 'create' | 'update';
type CameraCreateMode = 'manual' | 'nvr';

interface Props {
  mode: Mode;
  device?: CameraDevice | null;
}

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
}

const CameraForm = ({ mode, device }: Props) => {
  const router = useRouter();

  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [warehousesLoading, setWarehousesLoading] = useState(false);
  const [cameraMode, setCameraMode] = useState<CameraCreateMode>('manual');
  const [isNvrModalOpen, setIsNvrModalOpen] = useState(false);
  const [deviceTypes, setDeviceTypes] = useState<any[]>([]);
  const [deviceSubTypes, setDeviceSubTypes] = useState<any[]>([]);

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

  useEffect(() => {
    const fetchWarehouses = async () => {
      setWarehousesLoading(true);
      try {
        const res = await WarehouseService.fetchList({ page: 1, limit: 100 });
        setWarehouses(res.data || []);
      } catch (error) {
        handleApiError(error, toasts);
      } finally {
        setWarehousesLoading(false);
      }
    };
    fetchWarehouses();
  }, []);

  const validationSchema = Yup.object({
    warehouseId: Yup.number().required(),
    deviceType: Yup.string().required(),
    deviceName: Yup.string().required(),
    deviceCode: Yup.string().required(),
  });

  const formik = useFormik<FormValues>({
    initialValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async values => {
      try {
        if (mode === 'create') {
          const createPayload: CreateCameraDevicePayload = {
            deviceName: values.deviceName!.trim(),
            deviceCode: values.deviceCode!.trim(),
            deviceType: values.deviceType!,
            warehouseId: values.warehouseId!,
            location: values.location?.trim() || null,
            firmwareVersion: values.firmwareVersion?.trim() || null,
            ipAddress: values.ipAddress?.trim() || null,
            description: values.description?.trim() || null,
            config: values.config || {},
            isActive: true,
          };
          await CameraDeviceService.create(createPayload);
          toasts.success('Camera created');
        } else if (mode === 'update' && device?.id) {
          const updatePayload: UpdateCameraDevicePayload = {
            location: values.location?.trim() || null,
            firmwareVersion: values.firmwareVersion?.trim() || null,
            ipAddress: values.ipAddress?.trim() || null,
            description: values.description?.trim() || null,
            config: values.config || {},
          };

          await CameraDeviceService.update(device.id, updatePayload);
          toasts.success('Camera updated');
        }

        router.push('/admin/cameras');
      } catch (e) {
        handleApiError(e, toasts);
      }
    },
  });

  useEffect(() => {
    const loadDeviceTypes = async () => {
      const res = await CameraDeviceService.fetchDeviceTypes({
        page: 1,
        limit: 0,
        isActive: true,
      });

      setDeviceTypes(res.data || []);
    };

    loadDeviceTypes();
  }, []);
  const selectedDeviceType = useMemo(() => {
    return deviceTypes.find(dt => dt.key === formik.values.deviceType);
  }, [deviceTypes, formik.values.deviceType]);
  useEffect(() => {
    if (!selectedDeviceType?.id) return;

    const loadDeviceSubTypes = async () => {
      const res = await CameraDeviceService.fetchDeviceSubTypes({
        deviceTypeId: selectedDeviceType.id,
        page: 1,
        limit: 0,
        isActive: true,
      });

      setDeviceSubTypes(res.data || []);
    };

    loadDeviceSubTypes();
  }, [selectedDeviceType]);
  const filteredSubTypes = useMemo(() => {
    if (!selectedDeviceType?.id) return [];

    return deviceSubTypes.filter(st => st.deviceTypeId === selectedDeviceType.id);
  }, [deviceSubTypes, selectedDeviceType]);
  useEffect(() => {
    const selectedSubType = formik.values.config?.deviceSubType;

    if (!selectedSubType) return;

    const isValid = filteredSubTypes.some(st => st.key === selectedSubType);

    if (!isValid) {
      formik.setFieldValue('config.deviceSubType', null);
    }
  }, [filteredSubTypes, formik]);

  const isManual = cameraMode === 'manual';

  return (
    <div className="rounded-xl border border-app-default bg-app-surface p-6 shadow-theme-xs">
      <FormikProvider value={formik}>
        <Form className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SelectInput
            label="Warehouse"
            name="warehouseId"
            required
            options={warehouses.map(w => ({
              label: w.warehouseName,
              value: w.id,
            }))}
            disabled={formik.isSubmitting}
            placeholder={warehousesLoading ? 'Loading...' : 'Select warehouse'}
          />
          <SelectInput
            label="Device Type"
            name="deviceType"
            placeholder={deviceTypes.length ? 'Select device type' : 'Loading device types...'}
            required
            options={deviceTypes.map(dt => ({
              label: dt.value, // Camera, Sensor
              value: dt.key, // camera, sensor
            }))}
            disabled={formik.isSubmitting}
          />
          <SelectInput
            label="Device Sub Type"
            name="config.deviceSubType"
            placeholder={
              !formik.values.deviceType
                ? 'Select device type first'
                : !deviceSubTypes.length
                  ? 'Loading device sub types...'
                  : 'Select device sub type'
            }
            options={filteredSubTypes.map(st => ({
              label: st.value,
              value: st.key,
            }))}
            disabled={!formik.values.deviceType}
          />

          {formik.values.deviceType === 'camera' && (
            <div className="md:col-span-3 flex justify-end">
              <Button
                type="dashed"
                onClick={() => {
                  setCameraMode('nvr');
                  setIsNvrModalOpen(true);
                }}
                className="!border-app-default !text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-app-primary"
              >
                Fetch Cameras from NVR
              </Button>
            </div>
          )}

          <TextInput label="Device Name" name="deviceName" required disabled={!isManual} />
          <TextInput label="Device Code" name="deviceCode" required disabled={!isManual} />

          {isManual && (
            <>
              <TextInput label="Location" name="location" />
              <TextInput label="Firmware Version" name="firmwareVersion" />
              <TextInput label="IP Address" name="ipAddress" />
            </>
          )}
          {isManual && (
            <div className="md:col-span-3">
              <TextAreaInput label="Description" name="description" rows={4} />
            </div>
          )}

          <div className="md:col-span-3 flex justify-end pt-4">
            <Button
              type="primary"
              htmlType="submit"
              loading={formik.isSubmitting}
              disabled={!formik.isValid}
              className="!border-none !bg-[var(--color-app-primary)] hover:!bg-[var(--color-app-secondary)]"
            >
              {mode === 'create' ? 'Create Device' : 'Save Changes'}
            </Button>
          </div>
        </Form>
      </FormikProvider>

      <NvrConnectModal
        open={isNvrModalOpen}
        onClose={() => {
          setIsNvrModalOpen(false);
          setCameraMode('manual');
        }}
        warehouseId={formik.values.warehouseId!}
        existingCameraCount={0}
      />
    </div>
  );
};

export default CameraForm;
