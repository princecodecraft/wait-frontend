'use client';

import { Button } from 'antd';
import { FormikProvider, Form, useFormik } from 'formik';
import * as Yup from 'yup';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import TextInput from '@/components/common/form/TextInput';


export type Mode = 'create' | 'update';

export type DeviceLocation = {
  id?: number;
  cameraName: string;
  deviceType: string;
  warehouse: string;
  floor: number | '';
  section: string;
  mountingType: string;
  height: number | '';
  direction: string;
};

interface Props {
  mode: Mode;
  data?: DeviceLocation | null;
}

const schema = Yup.object({
  cameraName: Yup.string().required('Camera name required'),
  deviceType: Yup.string().required('Device type required'),
  warehouse: Yup.string().required('Warehouse required'),
  floor: Yup.number().typeError('Floor required').required(),
  section: Yup.string().required('Section required'),
  mountingType: Yup.string().required('Mounting type required'),
  height: Yup.number().typeError('Height required').min(1).required(),
  direction: Yup.string().required('Direction required'),
});


const DeviceLocationForm = ({ mode, data }: Props) => {
  const router = useRouter();

  const [isEditMode, setIsEditMode] = useState(mode === 'create');
  const isDisabled = mode === 'update' && !isEditMode;

  const createInitialValues: DeviceLocation = {
    cameraName: '',
    deviceType: '',
    warehouse: '',
    floor: '',
    section: '',
    mountingType: '',
    height: '',
    direction: '',
  };

  const updateInitialValues: DeviceLocation = {
    cameraName: data?.cameraName || '',
    deviceType: data?.deviceType || '',
    warehouse: data?.warehouse || '',
    floor: data?.floor ?? '',
    section: data?.section || '',
    mountingType: data?.mountingType || '',
    height: data?.height ?? '',
    direction: data?.direction || '',
  };

  const formik = useFormik<DeviceLocation>({
    initialValues: mode === 'create' ? createInitialValues : updateInitialValues,
    validationSchema: schema,
    enableReinitialize: true,
    onSubmit: async values => {
      if (mode === 'create') {
        console.log('CREATE payload', values);
      } else {
        console.log('UPDATE payload', values);
        setIsEditMode(false);
      }
      router.push('/admin/device-location');
    },
  });

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border">
      <FormikProvider value={formik}>
        <Form>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <TextInput
              name="cameraName"
              label="Camera Name"
              required
              disabled={isDisabled}
              placeholder="e.g. Camera-01"
            />

            <TextInput
              name="deviceType"
              label="Device Type"
              disabled={isDisabled}
              placeholder="e.g. DOME / BULLET / PTZ"
            />

            <TextInput
              name="warehouse"
              label="Warehouse"
              required
              disabled={isDisabled}
              placeholder="e.g. Main Warehouse"
            />

            <TextInput
              name="floor"
              label="Floor Number"
              type="number"
              disabled={isDisabled}
              placeholder="e.g. 1"
            />

            <TextInput
              name="section"
              label="Section"
              disabled={isDisabled}
              placeholder="e.g. A / B / C"
            />

            <TextInput
              name="mountingType"
              label="Mounting Type"
              disabled={isDisabled}
              placeholder="e.g. CEILING / WALL / POLE"
            />

            <TextInput
              name="height"
              label="Height (meters)"
              type="number"
              disabled={isDisabled}
              placeholder="e.g. 3.5"
            />

            <TextInput
              name="direction"
              label="View Direction"
              disabled={isDisabled}
              placeholder="e.g. NORTH / SOUTH / EAST / WEST"
            />
          </div>

          <div className="flex justify-end mt-4 gap-3">
            {mode === 'update' && !isEditMode && (
              <Button type="default" onClick={() => setIsEditMode(true)}>
                Edit
              </Button>
            )}

            {(mode === 'create' || isEditMode) && (
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-secondary hover:!bg-primary !border-none px-6 rounded-xl"
                disabled={!formik.isValid || formik.isSubmitting}
                loading={formik.isSubmitting}
              >
                {mode === 'create' ? 'Save Location' : 'Update Location'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default DeviceLocationForm;