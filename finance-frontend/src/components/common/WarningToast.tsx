import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

interface Props {
  message: string;
  onClose: () => void;
  duration?: number;
}

export default function WarningToast({ message, onClose, duration = 6000 }: Props) {
  useEffect(() => {
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [onClose, duration]);

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm">
      <div className="flex items-start gap-3 bg-amber-50 border border-amber-300 text-amber-900 rounded-xl shadow-lg px-4 py-3">
        <AlertTriangle size={20} className="text-amber-500 shrink-0 mt-0.5" />
        <p className="text-sm flex-1">{message}</p>
        <button onClick={onClose} className="text-amber-500 hover:text-amber-700 transition-colors" aria-label="Dismiss">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}