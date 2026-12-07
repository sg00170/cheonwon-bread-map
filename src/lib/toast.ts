export type ToastType = "success" | "error" | "info";

export interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

type Listener = (item: ToastItem) => void;
let listeners: Listener[] = [];

/** 토스트 메시지 발행 */
export function toast(message: string, type: ToastType = "info") {
  const item: ToastItem = { id: Date.now() + Math.random(), message, type };
  listeners.forEach((fn) => fn(item));
}

/** ToastContainer 내부에서 구독 */
export function subscribeToast(fn: Listener) {
  listeners.push(fn);
  return () => {
    listeners = listeners.filter((l) => l !== fn);
  };
}
