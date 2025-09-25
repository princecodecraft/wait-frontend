import { createPortal } from 'react-dom';
import { useEffect, useState } from 'react';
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

const ToastItem: React.FC<ToastItemProps> = ({ toast, onRemove }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Trigger animation after mount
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
        return <CircleCheckBig className="w-5 h-5 text-green-500" />;
      case 'error':
        return <XCircleIcon className="w-5 h-5 text-red-500" />;
      case 'warning':
        return <CircleAlert className="w-5 h-5 text-yellow-500" />;
      case 'info':
      default:
        return <CircleEllipsis className="w-5 h-5 text-blue-500" />;
    }
  };

  const getBorderColor = () => {
    switch (toast.type) {
      case 'success':
        return 'border-green-500';
      case 'error':
        return 'border-red-500';
      case 'warning':
        return 'border-yellow-500';
      case 'info':
      default:
        return 'border-blue-500';
    }
  };

  return (
    <div
      className={`transform transition-all duration-300 ease-in-out ${
        isVisible ? 'animate-fadeInUp translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
      } bg-white rounded-lg shadow-lg border-l-4 ${getBorderColor()} p-4 mb-3 min-w-80 max-w-md`}
      style={{ zIndex: 9999 }}
    >
      <div className="flex items-start justify-between" style={{ zIndex: 9999 }}>
        <div className="flex items-start space-x-3" style={{ zIndex: 9999 }}>
          {getIcon()}
          <div className="flex-1" style={{ zIndex: 9999 }}>
            <h4 className="text-sm font-medium text-gray-900">{toast.title}</h4>
            {toast.message && <p className="text-sm text-gray-600 mt-1">{toast.message}</p>}
          </div>
        </div>
        <button
          onClick={handleRemove}
          className="ml-3 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <DiamondMinus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || typeof window === 'undefined') {
    return null;
  }

  return createPortal(
    <div className="fixed top-4 right-4 z-50 space-y-2" style={{ zIndex: 9999 }}>
      {toasts.map(toast => (
        <ToastItem key={toast.id} toast={toast} onRemove={removeToast} />
      ))}
    </div>,
    document.body,
  );
};
