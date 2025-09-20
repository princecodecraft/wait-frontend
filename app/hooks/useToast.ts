import { useState, useCallback } from 'react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}

export interface ToastOptions {
  title: string;
  message?: string;
  duration?: number;
  type?: ToastType;
}

type ToastHandler = (options: ToastOptions) => string;

// ------- Internal store for global control -------
let addToastHandler: ToastHandler | null = null;
let clearAllHandler: (() => void) | null = null;

// Global API (you can import `toasts`)
export const toasts = {
  success: (title: string, message?: string, duration?: number) =>
    addToastHandler?.({ title, message, duration, type: 'success' }),

  error: (title: string, message?: string, duration?: number) =>
    addToastHandler?.({ title, message, duration, type: 'error' }),

  warning: (title: string, message?: string, duration?: number) =>
    addToastHandler?.({ title, message, duration, type: 'warning' }),

  info: (title: string, message?: string, duration?: number) =>
    addToastHandler?.({ title, message, duration, type: 'info' }),

  clearAll: () => clearAllHandler?.(),
};

// ------- Hook that controls rendering -------
export const useToast: any = () => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const generateId = () => Math.random().toString(36).substring(2) + Date.now().toString(36);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  }, []);

  const addToast = useCallback(
    (options: ToastOptions) => {
      const id = generateId();
      const toast: Toast = {
        id,
        type: options.type || 'info',
        title: options.title,
        message: options.message,
        duration: options.duration || 5000,
      };

      setToasts(prev => [...prev, toast]);

      if (toast.duration && toast.duration > 0) {
        setTimeout(() => removeToast(id), toast.duration);
      }

      return id;
    },
    [removeToast],
  );

  const clearAll = useCallback(() => setToasts([]), []);

  // Register global handlers
  addToastHandler = addToast;
  clearAllHandler = clearAll;

  return {
    toasts,
    removeToast,
  };
};
