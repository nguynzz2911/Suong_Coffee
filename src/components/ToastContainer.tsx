import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export function ToastContainer() {
  const { toasts } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-[#1E352F] text-[#FAF7F2] text-xs sm:text-sm font-medium shadow-xl border border-white/15 animate-fade-up"
        >
          {toast.type === 'info' ? (
            <Info className="w-4 h-4 text-[#F3CFA0] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#7AD3A8] shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
