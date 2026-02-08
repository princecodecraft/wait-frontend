'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { Toast, useToast } from '@/hooks/useToast';
import {
  CircleCheckBig,
  CircleAlert,
  CircleEllipsis,
  XCircleIcon,
  DiamondMinus,
} from 'lucide-react';

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

const subscribe = () => () => {};

const useIsClient = () =>
  useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleRemove = () => {
    setIsVisible(false);
    setTimeout(() => onRemove(toast.id), 300);
  };

  const getIcon = () => {
    switch (toast.type) {
      case 'success':
        return <CircleCheckBig className="w-5 h-5 text-[var(--color-app-status-success)]" />;
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-[var(--color-app-status-danger)]" />;
      case 'warning':
        return <CircleAlert className="w-5 h-5 text-[var(--color-app-status-warning)]" />;
      case 'info':
      default:
        return <CircleEllipsis className="w-5 h-5 text-[var(--color-app-status-info)]" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-[var(--color-app-status-success)]';
      case 'error':
        return 'border-[var(--color-app-status-danger)]';
      case 'warning':
        return 'border-[var(--color-app-status-warning)]';
      case 'info':
      default:
        return 'border-[var(--color-app-status-info)]';
    }
  };

  return (
    <div
      className={`transform transition-all duration-300 ease-in-out ${
        isVisible ? 'animate-fadeInUp translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      } mb-3 min-w-80 max-w-md rounded-lg border border-app-default border-l-4 bg-app-surface p-4 shadow-theme-lg ${getBorderColor()}`}
      style={{ zIndex: 9999 }}
    >
      <div className="flex items-start justify-between" style={{ zIndex: 9999 }}>
        <div className="flex items-start space-x-3" style={{ zIndex: 9999 }}>
          {getIcon()}
          <div className="flex-1" style={{ zIndex: 9999 }}>
            <h4 className="text-sm font-medium text-[var(--color-app-text-primary)]">
              {toast.title}
            </h4>
            {toast.message && <p className="mt-1 text-sm text-app-muted">{toast.message}</p>}
          </div>
        </div>
        <button
          onClick={handleRemove}
          className="ml-3 text-[var(--color-app-text-subtle)] transition-colors hover:text-[var(--color-app-text-primary)]"
        >
          <DiamondMinus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();
  const isClient = useIsClient();
  if (!isClient) return null;

  return createPortal(
    <div className="fixed top-4 right-4 z-50 space-y-2" style={{ zIndex: 9999 }}>
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>,
    document.body,
  );
};
