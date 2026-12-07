"use client";

import { useState, useEffect } from "react";
import { subscribeToast, ToastItem, ToastType } from "@/lib/toast";
import { cn } from "@/lib/utils";

const DURATION = 3000;

const STYLE: Record<ToastType, string> = {
  success: "bg-green-500",
  error:   "bg-red-500",
  info:    "bg-gray-800",
};

const ICON: Record<ToastType, string> = {
  success: "✅",
  error:   "❌",
  info:    "ℹ️",
};

export default function ToastContainer() {
  const [toasts, setToasts] = useState<(ToastItem & { visible: boolean })[]>([]);

  useEffect(() => {
    return subscribeToast((item) => {
      // 추가
      setToasts((prev) => [...prev, { ...item, visible: true }]);

      // fade-out 시작 (DURATION - 300ms 후)
      setTimeout(() => {
        setToasts((prev) =>
          prev.map((t) => (t.id === item.id ? { ...t, visible: false } : t))
        );
      }, DURATION - 300);

      // 제거
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== item.id));
      }, DURATION);
    });
  }, []);

  return (
    <div className="fixed top-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={cn(
            "flex items-center gap-2 px-4 py-3 rounded-xl shadow-xl",
            "text-sm font-semibold text-white min-w-[200px] max-w-[320px]",
            "transition-all duration-300",
            t.visible ? "opacity-100 translate-x-0" : "opacity-0 translate-x-4",
            STYLE[t.type]
          )}
        >
          <span>{ICON[t.type]}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}
