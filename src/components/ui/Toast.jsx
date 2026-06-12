import { useEffect, useState } from 'react';
import { CheckCircle, AlertCircle, AlertTriangle, X } from 'lucide-react';

let toastId = 0;
let addToastFn = null;

export function toast(msg, type = '') {
  if (addToastFn) addToastFn(msg, type);
}

const icons = {
  success: <CheckCircle size={18} className="text-white" />,
  error: <AlertCircle size={18} className="text-white" />,
  warn: <AlertTriangle size={18} className="text-white" />,
};

const bgColors = {
  success: 'bg-success',
  error: 'bg-danger',
  warn: 'bg-warning',
};

export function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    addToastFn = (msg, type) => {
      const id = ++toastId;
      setToasts((prev) => [...prev, { id, msg, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3500);
    };
    return () => { addToastFn = null; };
  }, []);

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <div className="fixed bottom-6 left-6 z-[9999] flex flex-col gap-2">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-semibold shadow-lg animate-in ${bgColors[t.type] || 'bg-sidebar'}`}
        >
          {icons[t.type] || null}
          <span className="flex-1">{t.msg}</span>
          <button onClick={() => removeToast(t.id)} className="opacity-70 hover:opacity-100">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
