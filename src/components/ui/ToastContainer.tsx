import { CheckCircle, XCircle, Info, X } from 'lucide-react';
import { useToast } from '../../contexts/ToastContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl min-w-[280px] max-w-[380px] backdrop-blur-md border animate-slide-in
            ${t.type === 'success' ? 'bg-[#0a1f1a] border-[#00d4aa]/40 text-white' :
              t.type === 'error' ? 'bg-[#1f0a0a] border-red-500/40 text-white' :
              'bg-[#0a0f1e] border-white/10 text-white'}`}
        >
          {t.type === 'success' && <CheckCircle size={18} className="text-[#00d4aa] shrink-0" />}
          {t.type === 'error' && <XCircle size={18} className="text-red-400 shrink-0" />}
          {t.type === 'info' && <Info size={18} className="text-blue-400 shrink-0" />}
          <span className="text-sm flex-1">{t.message}</span>
          <button onClick={() => removeToast(t.id)} className="text-white/40 hover:text-white/80 transition-colors">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
