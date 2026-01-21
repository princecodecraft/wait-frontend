'use client';

import { Modal, Button } from 'antd';
import { useFormikContext } from 'formik';
import TextInput from '@/components/common/form/TextInput';
import SelectInput from '@/components/common/form/SelectInput';
import { toasts } from '@/hooks/useToast';

interface Props {
  open: boolean;
  onClose: () => void;
   warehouseId: number | null;
}

const DB_TYPE_OPTIONS = [
  { label: 'PostgreSQL', value: 'postgres' },
];

const WarehouseDbConnectModal = ({ open, onClose, warehouseId }: Props) => {
  const { values } = useFormikContext<any>();

  const handleTestConnection = () => {
    const payload = {
    warehouseId,
      type: values.dbType,
      host: values.dbHost,
      port: values.dbPort,
      username: values.dbUsername,
      password: values.dbPassword,
      database: values.dbDatabase,
    };

    console.log('DB CONNECT PAYLOAD:', payload);
    toasts.success('DB config printed in console');
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
      title="Connect Warehouse Database"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SelectInput
          name="dbType"
          label="Database Type"
          options={DB_TYPE_OPTIONS}
          placeholder="Select database type"
          required
        />

        <TextInput
          name="dbHost"
          label="DB Host"
          placeholder="e.g. 64.227.158.232"
          required
        />

        <TextInput
          name="dbPort"
          label="DB Port"
          type="number"
          placeholder="e.g. 5432"
          required
        />

        <TextInput
          name="dbUsername"
          label="DB Username"
          placeholder="e.g. noco_user"
          required
        />

        <TextInput
          name="dbPassword"
          label="DB Password"
          type="password"
          placeholder="Enter database password"
          required
        />

        <TextInput
          name="dbDatabase"
          label="Database Name"
          placeholder="e.g. wait_admin_new"
          required
        />
      </div>

      <div className="flex justify-end gap-3 mt-6">
        <Button onClick={onClose}>Cancel</Button>
        <Button type="primary" onClick={handleTestConnection}>
          Test Connection
        </Button>
      </div>
    </Modal>
  );
};

export default WarehouseDbConnectModal;