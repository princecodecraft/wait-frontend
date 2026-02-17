'use client';
import { Button, Dropdown } from 'antd';
import type { MenuProps } from 'antd';
import { DeleteOutlined, EditOutlined, EllipsisOutlined, EyeOutlined } from '@ant-design/icons';

type RowActionsMenuProps = {
  entityLabel: string;
  onView?: () => void | Promise<void>;
  onEdit?: () => void | Promise<void>;
  onDelete?: () => void | Promise<void>;
};

const RowActionsMenu = ({ entityLabel, onView, onEdit, onDelete }: RowActionsMenuProps) => {
  const items: MenuProps['items'] = [];

  if (onView) {
    items.push({
      key: 'view',
      icon: <EyeOutlined />,
      label: 'View',
    });
  }

  if (onEdit) {
    items.push({
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Edit',
    });
  }

  if (onDelete) {
    items.push({
      key: 'delete',
      icon: <DeleteOutlined />,
      danger: true,
      label: 'Delete',
    });
  }

  const handleMenuClick: MenuProps['onClick'] = async ({ key, domEvent }) => {
    domEvent.preventDefault();
    domEvent.stopPropagation();

    if (key === 'view' && onView) {
      await onView();
      return;
    }
    if (key === 'edit' && onEdit) {
      await onEdit();
      return;
    }
    if (key === 'delete' && onDelete) {
      await onDelete();
    }
  };

  if (!items.length) return null;

  return (
    <Dropdown
      trigger={['click']}
      placement="bottomRight"
      menu={{ items, onClick: handleMenuClick }}
      classNames={{ root: 'row-actions-menu' }}
    >
      <Button
        icon={<EllipsisOutlined />}
        aria-label={`Actions for ${entityLabel}`}
        className="!h-8 !w-8 !rounded-lg !border-app-default !bg-app-surface !p-0 !text-app-muted hover:!border-[var(--color-app-primary)] hover:!text-[var(--color-app-text-primary)] dark:!bg-gray-800 dark:!border-gray-700 dark:!text-gray-400 dark:hover:!text-white dark:hover:!border-gray-600"
      />
    </Dropdown>
  );
};

export default RowActionsMenu;
