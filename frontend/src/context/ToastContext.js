import React, { createContext, useContext, useCallback, useState } from 'react';
import './toast.css';

const ToastContext = createContext({ notify: () => {} });

const ICONS = { success: '✓', error: '✕', warning: '!', info: 'i' };

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const notify = useCallback((message, opts = {}) => {
    const id = Math.random().toString(36).slice(2);
    const toast = {
      id,
      message,
      title: opts.title,
      type: opts.type || 'info',
      duration: opts.duration ?? 4200,
    };
    setToasts((t) => [toast, ...t].slice(0, 5));
    if (toast.duration > 0) setTimeout(() => dismiss(id), toast.duration);
    return id;
  }, [dismiss]);

  return (
    <ToastContext.Provider value={{ notify, dismiss }}>
      {children}
      <div className="toast-stack" role="region" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}`} onClick={() => dismiss(t.id)}>
            <span className={`toast-icon toast-icon-${t.type}`}>{ICONS[t.type]}</span>
            <div className="toast-body">
              {t.title && <div className="toast-title">{t.title}</div>}
              <div className="toast-message">{t.message}</div>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
export default ToastContext;
