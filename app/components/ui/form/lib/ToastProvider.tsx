// components/inventory/ToastProvider.tsx
"use client";
import React, { createContext, useContext, useState, ReactNode } from "react";

type Toast = { id: string; message: string; type?: "success" | "error" | "info" };
type ToastCtx = { push: (t: Omit<Toast, "id">) => void };

const ToastContext = createContext<ToastCtx | undefined>(undefined);
export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
};

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = (t: Omit<Toast, "id">) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setToasts((s) => [{ id, ...t }, ...s]);
    setTimeout(() => setToasts((s) => s.filter((x) => x.id !== id)), 3000);
  };
  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="fixed right-0 z-50 space-y-2 top-5 w-96">
        {toasts.map((t) => (
          <div key={t.id} className={`p-3 rounded shadow border ${t.type === "success" ? "bg-green-200 border-green-600" : t.type === "error" ? "bg-red-200 border-red-600" : "bg-blue-200 border-blue-600"}`}>
            <div className="text-sm">{t.message}</div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
