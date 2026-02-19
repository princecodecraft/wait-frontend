'use client';
import { Modal } from 'antd';
import { ReactNode } from 'react';

interface ConfirmationModalProps {
    title: string;
    description: string;
    onConfirm: () => void;
    children: ReactNode;
    okText?: string;
    cancelText?: string;
}

const ConfirmationModal = ({
    title,
    description,
    onConfirm,
    children,
    okText = 'Yes',
    cancelText = 'No',
}: ConfirmationModalProps) => {
    const confirm = () => {
        Modal.confirm({
            title: title,
            content: description,
            okText: okText,
            cancelText: cancelText,
            onOk() {
                onConfirm();
            },
        });
    };

    return <span onClick={confirm}>{children}</span>;
};

export default ConfirmationModal;
