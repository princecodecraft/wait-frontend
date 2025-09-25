import { useState, useCallback, useEffect } from 'react';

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

// Centralized toast state management
const toastStore = {
  toasts: [] as Toast[],
  listeners: [] as ((toasts: Toast[]) => void)[],

  addToast(options: ToastOptions): string {
    const id = Math.random().toString(36).substring(2) + Date.now().toString(36);
    const toast: Toast = {
      id,
      type: options.type || 'info',
      title: options.title,
      message: options.message,
      duration: options.duration || 5000,
    };

    toastStore.toasts = [...toastStore.toasts, toast];
    toastStore.notify();

    if (toast.duration && toast.duration > 0) {
      setTimeout(() => toastStore.removeToast(id), toast.duration);
    }

    return id;
  },

  removeToast(id: string) {
    toastStore.toasts = toastStore.toasts.filter(toast => toast.id !== id);
    toastStore.notify();
  },

  clearAll() {
    toastStore.toasts = [];
    toastStore.notify();
  },

  notify() {
    toastStore.listeners.forEach(listener => listener(toastStore.toasts));
  },

  subscribe(listener: (toasts: Toast[]) => void) {
    toastStore.listeners.push(listener);
    return () => {
      toastStore.listeners = toastStore.listeners.filter(l => l !== listener);
    };
  },
};

// Global toasts API
export const toasts = {
  success: (title: string, message?: string, duration?: number): string =>
    toastStore.addToast({ title, message, duration, type: 'success' }),
  error: (title: string, message?: string, duration?: number): string =>
    toastStore.addToast({ title, message, duration, type: 'error' }),
  warning: (title: string, message?: string, duration?: number): string =>
    toastStore.addToast({ title, message, duration, type: 'warning' }),
  info: (title: string, message?: string, duration?: number): string =>
    toastStore.addToast({ title, message, duration, type: 'info' }),
  clearAll: () => toastStore.clearAll(),
};

export interface UseToastReturn {
  toasts: Toast[];
  removeToast: (id: string) => void;
  success: (title: string, message?: string, duration?: number) => string;
  error: (title: string, message?: string, duration?: number) => string;
  warning: (title: string, message?: string, duration?: number) => string;
  info: (title: string, message?: string, duration?: number) => string;
  clearAll: () => void;
}

export const useToast = (): UseToastReturn => {
  const [toastList, setToastList] = useState<Toast[]>(toastStore.toasts);

  useEffect(() => {
    const unsubscribe = toastStore.subscribe(setToastList);
    return unsubscribe;
  }, []);

  const removeToast = useCallback((id: string) => {
    toastStore.removeToast(id);
  }, []);

  return {
    toasts: toastList,
    removeToast,
    success: toasts.success,
    error: toasts.error,
    warning: toasts.warning,
    info: toasts.info,
    clearAll: toasts.clearAll,
  };
};
