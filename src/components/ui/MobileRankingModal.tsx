"use client";

import { cn } from "@/lib/utils";
import { useModalBack } from "@/hooks/useModalBack";
import { StoreDetail } from "@/types";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  stores: StoreDetail[];
  isLoading?: boolean;
  onStoreClick: (index: number) => void;
}

const MAX_RANK = 20;

export default function MobileRankingModal({ isOpen, onClose, stores, isLoading, onStoreClick }: Props) {
  useModalBack(isOpen, onClose);

  if (!isOpen) return null;

  const ranked = stores
    .map((store, originalIndex) => ({ store, originalIndex }))
    .sort((a, b) => {
      if (b.store.upVotes !== a.store.upVotes) return b.store.upVotes - a.store.upVotes;
      if (b.store.likeCount !== a.store.likeCount) return b.store.likeCount - a.store.likeCount;
      return a.originalIndex - b.originalIndex;
    })
    .slice(0, MAX_RANK);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full rounded-t-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
        {/* 핸들 */}
        <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-brand-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 bg-brand-100 rounded-md flex items-center justify-center text-xs">🏆</span>
            <h2 className="text-sm font-bold text-brand-500">지도 주변 매장</h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400"
          >
            ✕
          </button>
        </div>

        {/* 목록 */}
        <ul className="flex-1 overflow-y-auto pb-4">
          {isLoading && Array.from({ length: 5 }).map((_, i) => (
            <li key={i} className="px-3.5 py-2.5 border-b border-brand-50">
              <div className="flex gap-2.5 items-center">
                <div className="w-4 h-4 bg-gray-100 rounded animate-pulse" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-3/4" />
                  <div className="h-2 bg-gray-100 rounded animate-pulse w-1/2" />
                  <div className="h-3 bg-gray-100 rounded animate-pulse w-1/3" />
                </div>
              </div>
            </li>
          ))}

          {!isLoading && ranked.length === 0 && (
            <li className="px-4 py-8 text-center text-xs text-gray-400">
              등록된 매장이 없습니다.
            </li>
          )}

          {!isLoading && ranked.map(({ store, originalIndex }, idx) => {
            const rank   = idx + 1;
            const isTop3 = rank <= 3;
            

            return (
              <li
                key={store.id}
                onClick={() => { onStoreClick(originalIndex); onClose(); }}
                className="flex items-start gap-2.5 px-3.5 py-2.5 border-b border-brand-50 hover:bg-brand-50 cursor-pointer transition"
              >
                <span className={cn(
                  "text-[13px] font-extrabold min-w-[18px] pt-0.5",
                  isTop3 ? "text-red-500" : "text-brand-500"
                )}>
                  {rank}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold truncate">{store.name}</p>
                  <p className="text-[11px] text-gray-400 mb-1 truncate">{store.address}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-bold text-brand-500">
                      {store.price.toLocaleString("ko-KR")}원
                    </span>
                    <span className="text-[11px] text-gray-400">{store.reportedAt}</span>
                  </div>
                </div>

                
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
