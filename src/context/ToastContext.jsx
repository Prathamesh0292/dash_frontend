import { createContext, useCallback, useMemo, useState } from 'react';

export const ToastContext = createContext(null);

let toastIdCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4000 }) => {
      toastIdCounter += 1;
      const id = toastIdCounter;
      const toast = { id, title, message, type };

      setToasts((prev) => [...prev.slice(-3), toast]);

      if (duration > 0) {
        window.setTimeout(() => {
          dismissToast(id);
        }, duration);
      }

      return id;
    },
    [dismissToast]
  );

  const value = useMemo(
    () => ({
      toasts,
      addToast,
      dismissToast,
      success: (message, title = 'Success') =>
        addToast({ type: 'success', title, message }),
      error: (message, title = 'Error') =>
        addToast({ type: 'error', title, message, duration: 5500 }),
      info: (message, title = 'Info') =>
        addToast({ type: 'info', title, message }),
    }),
    [toasts, addToast, dismissToast]
  );

  return <ToastContext.Provider value={value}>{children}</ToastContext.Provider>;
}
