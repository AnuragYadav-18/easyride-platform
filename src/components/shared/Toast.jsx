import { CheckCircle, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

const ICONS = {
  success: <CheckCircle size={16} className="text-green-500 shrink-0" />,
  error:   <AlertCircle size={16} className="text-red-500 shrink-0" />,
  warning: <AlertTriangle size={16} className="text-orange-500 shrink-0" />,
  info:    <Info size={16} className="text-blue-500 shrink-0" />,
};

const BG = {
  success: 'border-green-200 bg-green-50',
  error:   'border-red-200 bg-red-50',
  warning: 'border-orange-200 bg-orange-50',
  info:    'border-blue-200 bg-blue-50',
};

export default function ToastContainer({ toasts, dismiss }) {
  if (!toasts.length) return null;
  return (
    <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map(t => (
        <div
          key={t.id}
          className={`flex items-center gap-3 px-4 py-3 rounded-lg border shadow-card-hover pointer-events-auto
            animate-[slideIn_0.2s_ease-out] ${BG[t.type] || BG.info}`}
        >
          {ICONS[t.type] || ICONS.info}
          <p className="text-sm text-primary flex-1 leading-snug">{t.message}</p>
          <button onClick={() => dismiss(t.id)} className="text-muted hover:text-secondary shrink-0">
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
