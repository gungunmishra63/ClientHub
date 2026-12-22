import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { useCrm } from '../../context/CrmContext';

export default function ToastContainer() {
  const { toasts } = useCrm();
  if (!toasts.length) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.type === 'error' ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
