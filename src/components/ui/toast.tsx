"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState
} from "react";
import { CheckCircle2, XCircle } from "lucide-react";

type Toast = {
  id: number;
  message: string;
  tone: "success" | "error";
};

const ToastContext = createContext<{
  notify: (message: string, tone?: "success" | "error") => void;
}>({
  notify: () => {}
});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({
  children
}: {
  children: React.ReactNode;
}) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const notify = useCallback(
    (message: string, tone: "success" | "error" = "success") => {
      const id = Date.now() + Math.random();
      setToasts((current) => [...current, { id, message, tone }]);
      setTimeout(() => {
        setToasts((current) => current.filter((toast) => toast.id !== id));
      }, 3200);
    },
    []
  );

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 xl:bottom-6">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={
              "flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-bold shadow-glow-lg " +
              (toast.tone === "success"
                ? "border-emerald-200 bg-white text-emerald-700"
                : "border-red-200 bg-white text-red-700")
            }
          >
            {toast.tone === "success" ? (
              <CheckCircle2 className="size-5" />
            ) : (
              <XCircle className="size-5" />
            )}
            {toast.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
