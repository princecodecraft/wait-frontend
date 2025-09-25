'use client';
import '@ant-design/v5-patch-for-react-19';
import { Button } from 'antd';
import { useFormik, FormikProvider, Form } from 'formik';
import * as Yup from 'yup';
import FileInput from '@/components/common/form/FileInput';
import RichTextInput from '@/components/common/form/RichTextInput';
import SelectInput from '@/components/common/form/SelectInput';
import TextAreaInput from '@/components/common/form/TextAreaInput';
import TextInput from '@/components/common/form/TextInput';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toasts } from '@/hooks/useToast';

interface WarehouseFormProps {
  mode: 'create' | 'update';
  warehouse?: any;
}

const WarehouseForm = ({ mode, warehouse }: WarehouseFormProps) => {
  const router = useRouter();
  const [isEditMode, setIsEditMode] = useState(mode === 'create');

  const validationSchema = Yup.object({
    name: Yup.string().required('Name is required'),
    warehouseCode: Yup.string(),
    type: Yup.string().required('Type is required'),
    state: Yup.string().required('State is required'),
    commissionary: Yup.string().required('Commissionary is required'),
    district: Yup.string().required('District is required'),
    address: Yup.string().required('Address is required'),
    pinCode: Yup.string().required('Pin Code is required'),
    latitude: Yup.string(),
    longitude: Yup.string().required('Longitude is required'),
    whImageAndVideo: Yup.mixed(),
    aboutWarehouse: Yup.string(),
    landArea: Yup.number().required('Land Area is required').positive('Must be positive'),
    warehouseLength: Yup.number().positive('Must be positive'),
    width: Yup.number().required('Width is required').positive('Must be positive'),
    height: Yup.number().required('Height is required').positive('Must be positive'),
    maximumCapacity: Yup.number()
      .required('Maximum Capacity is required')
      .positive('Must be positive'),
    currentCapacity: Yup.number()
      .required('Current Capacity is required')
      .positive('Must be positive'),
    storageCapacity: Yup.number()
      .required('Storage Capacity is required')
      .positive('Must be positive'),
  });

  const formik = useFormik({
    initialValues: {
      name: warehouse?.name || '',
      warehouseCode: warehouse?.warehouseCode || '',
      type: warehouse?.type || '',
      state: warehouse?.state || '',
      commissionary: warehouse?.commissionary || '',
      district: warehouse?.district || '',
      address: warehouse?.address || '',
      pinCode: warehouse?.pinCode || '',
      latitude: warehouse?.latitude || '',
      longitude: warehouse?.longitude || '',
      whImageAndVideo: warehouse?.whImageAndVideo || null,
      aboutWarehouse: warehouse?.aboutWarehouse || '',
      landArea: warehouse?.landArea || '',
      warehouseLength: warehouse?.warehouseLength || '',
      width: warehouse?.width || '',
      height: warehouse?.height || '',
      maximumCapacity: warehouse?.maximumCapacity || '',
      currentCapacity: warehouse?.currentCapacity || '',
      storageCapacity: warehouse?.storageCapacity || '',
    },
    validationSchema,
    onSubmit: async values => {
      try {
        if (mode === 'create') {
          toasts.success('Warehouse created successfully!');
          // await createWarehouse(values);
        } else {
          toasts.success('Warehouse updated successfully!');
          // await updateWarehouse(warehouse!.id, values);
        }
        // router.push('/admin/warehouse');
      } catch (error) {
        console.error('Error saving warehouse:', error);
        toasts.error('Failed to save warehouse. Please try again.');
      }
    },
    enableReinitialize: true,
  });

  const isDisabled = mode === 'update' && !isEditMode;

  return (
    <div className="min-h-full w-full bg-white rounded-xl px-4 py-2 my-2">
      <FormikProvider value={formik}>
        <Form>
          <div>
            <div className="flex items-center gap-2 my-4">
              <h3 className="whitespace-nowrap me-2">Basic Information</h3>
              <div className="flex-1 border-t border-dotted border-gray-400"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <TextInput name="name" label="Name:" required disabled={isDisabled} />
              <TextInput name="warehouseCode" label="Warehouse Code:" disabled={isDisabled} />
              <TextInput name="type" label="Type:" required disabled={isDisabled} />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 my-4">
              <h3 className="whitespace-nowrap me-2">Address</h3>
              <div className="flex-1 border-t border-dotted border-gray-400"></div>
            </div>
            <div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <SelectInput
                  name="state"
                  label="State"
                  required
                  options={[
                    { label: 'Haryana', value: 'Haryana' },
                    { label: 'Uttar Pradesh', value: 'Uttar Pradesh' },
                    { label: 'Gujarat', value: 'Gujarat' },
                    { label: 'Punjab', value: 'Punjab' },
                  ]}
                  disabled={isDisabled}
                />
                <SelectInput
                  name="commissionary"
                  label="Commissionary"
                  required
                  options={[
                    { label: 'A', value: 'A' },
                    { label: 'B', value: 'B' },
                    { label: 'C', value: 'C' },
                    { label: 'D', value: 'D' },
                  ]}
                  disabled={isDisabled}
                />
                <SelectInput
                  name="district"
                  label="District"
                  required
                  options={[
                    { label: 'H', value: 'H' },
                    { label: 'I', value: 'I' },
                    { label: 'J', value: 'J' },
                    { label: 'K', value: 'K' },
                  ]}
                  disabled={isDisabled}
                />
              </div>
              <div className="my-2">
                <TextAreaInput name="address" label="Address:" required disabled={isDisabled} />
              </div>
              <div className="my-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <TextInput name="pinCode" label="Pin Code:" required disabled={isDisabled} />
                  <TextInput name="latitude" label="Latitude:" disabled={isDisabled} />
                  <TextInput name="longitude" label="Longitude:" required disabled={isDisabled} />
                </div>
              </div>
              <div className="my-2">
                <FileInput
                  name="whImageAndVideo"
                  label="WH Image & Video:"
                  accept="image/*,video/*"
                  multiple
                  disabled={isDisabled}
                />
              </div>
              <div className="my-2">
                <RichTextInput
                  name="aboutWarehouse"
                  label="About Warehouse:"
                  placeholder="Write something here..."
                  disabled={isDisabled}
                />
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 my-4">
              <h3 className="whitespace-nowrap me-2">Other Details</h3>
              <div className="flex-1 border-t border-dotted border-gray-400"></div>
            </div>
            <div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 my-2">
                <TextInput
                  name="landArea"
                  label="Land Area (Sq Meters):"
                  required
                  disabled={isDisabled}
                />
                <TextInput
                  name="warehouseLength"
                  label="Warehouse Length (Meters):"
                  disabled={isDisabled}
                />
                <TextInput name="width" label="Width (Meters):" required disabled={isDisabled} />
                <TextInput
                  name="height"
                  label="Height of the Warehouse (Meters):"
                  required
                  disabled={isDisabled}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-2">
                <TextInput
                  name="maximumCapacity"
                  label="Maximum Capacity of Bags:"
                  required
                  disabled={isDisabled}
                />
                <TextInput
                  name="currentCapacity"
                  label="Bag Capacity (Current):"
                  required
                  disabled={isDisabled}
                />
                <TextInput
                  name="storageCapacity"
                  label="Storage Capacity (MT):"
                  required
                  disabled={isDisabled}
                />
              </div>
            </div>
          </div>
          <div className="flex justify-end my-4">
            {mode === 'update' && !isEditMode && (
              <button
                type="button"
                onClick={() => setIsEditMode(true)}
                className="mb-4 bg-secondary text-white px-4 py-2 rounded hover:bg-primary transition-colors"
              >
                Edit
              </button>
            )}
            {(isEditMode || mode === 'create') && (
              <Button
                type="primary"
                htmlType="submit"
                className="!bg-secondary hover:!bg-primary !border-none !shadow-sm px-6 py-2 min-w-30"
                size="large"
              >
                {mode === 'create' ? 'Save' : 'Update'}
              </Button>
            )}
          </div>
        </Form>
      </FormikProvider>
    </div>
  );
};

export default WarehouseForm;
