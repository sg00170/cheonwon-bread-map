"use client";

import { cn } from "@/lib/utils";
import type { DemoStore } from "@/lib/demoStores";
import { useModalBack } from "@/hooks/useModalBack";

interface Props {
  store: DemoStore;
  liked: boolean;
  onClose: () => void;
  onToggle: () => void;
}
export default function StoreDetailModal({store, liked, onClose, onToggle}: Props) {
  useModalBack(true, onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
      <section role="dialog" aria-modal="true" aria-labelledby="store-title" className="bg-white w-full sm:w-[480px] sm:rounded-2xl rounded-t-2xl max-h-[82vh] overflow-y-auto shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100">
          <div><h2 id="store-title" className="text-sm font-bold">{store.name}</h2>
            <p className="text-xs text-gray-500">{store.address}{!store.lat && " · 좌표 미확인"}</p></div>
          <button aria-label="매장 상세 닫기" className="w-8 h-8 text-gray-500" onClick={onClose}>✕</button>
        </div>
        <div className="p-5 space-y-4">
          <div className="w-20 h-20 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center text-2xl">🍞</div>
          <div className="grid grid-cols-2 gap-2">
            <InfoCell label="예시 가격" value={store.price.toLocaleString("ko-KR")+"원"} highlight />
            <InfoCell label="예시 메뉴" value={store.menuName} />
            <InfoCell label="영업시간" value={store.hours || "미등록"} />
          </div>
          <button onClick={onToggle} aria-pressed={liked} className={cn("w-full py-2.5 rounded-xl border text-sm font-semibold",
            liked ? "bg-pink-50 border-pink-400 text-pink-500" : "border-gray-200 text-gray-600 hover:bg-gray-50")}>{liked?"🩷 찜 해제":"🤍 찜하기"}</button>
          <p className="text-xs text-gray-500">찜한 매장은 이 브라우저에 저장돼요.</p>
        </div>
      </section>
    </div>
  );
}
function InfoCell({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="bg-gray-50 rounded-xl px-3 py-2.5">
      <p className="text-[10px] text-gray-400 mb-0.5">{label}</p>
      <p className={cn("text-sm font-bold", highlight ? "text-brand-500" : "text-gray-800")}>{value}</p>
    </div>
  );
}
