import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { ToastMessage } from '../types/store';

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2.5rem)]"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="animate-fade-up flex items-start gap-3 bg-[#24211F] text-[#FFFFFF] px-4 py-3.5 shadow-lg border border-[#B08A5A]/30"
        >
          {toast.type === 'success' && (
            <CheckCircle2 className="h-4 w-4 text-[#B08A5A] shrink-0 mt-0.5" />
          )}
          {toast.type === 'info' && (
            <Info className="h-4 w-4 text-[#E8DFD3] shrink-0 mt-0.5" />
          )}
          {toast.type === 'error' && (
            <AlertCircle className="h-4 w-4 text-[#E5A39B] shrink-0 mt-0.5" />
          )}
          <p className="text-sm leading-snug flex-1 text-[#F5F1EB]">{toast.message}</p>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#E8DFD3]/70 hover:text-white transition-colors shrink-0"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
