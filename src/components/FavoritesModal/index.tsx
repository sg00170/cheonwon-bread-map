"use client";


import { useModalBack } from "@/hooks/useModalBack";
import { cn } from "@/lib/utils";
import { StoreDetail } from "@/types";

interface FavoritesModalProps {
  isOpen: boolean;
  onClose: () => void;
  favorites?: StoreDetail[];
  onStoreClick: (store: StoreDetail) => void;
  isMember?: boolean;
}

export default function FavoritesModal({
  isOpen,
  onClose,
  favorites = [],
  onStoreClick,
  isMember = false,
}: FavoritesModalProps) {

  useModalBack(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/30"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-pink-500">🩷</span>
            <h2 className="text-sm font-bold">찜 목록</h2>
            {favorites.length > 0 && (
              <span className="text-xs text-gray-400">{favorites.length}개</span>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-400"
          >
            ✕
          </button>
        </div>

        {/* 비회원 안내 배너 */}
        {!isMember && (
          <div className="mx-4 mt-3 rounded-xl bg-pink-50 border border-pink-100 px-4 py-3 flex items-center justify-between gap-3">
            <p className="text-xs text-gray-500 leading-5">
              지금 찜 목록은 이 기기에만 저장돼요.<br />
            </p>
          </div>
        )}

        {/* 목록 */}
        <div className={cn("overflow-y-auto", isMember ? "max-h-80" : "max-h-72")}>
          {favorites.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <span className="text-4xl">🤍</span>
              <p className="text-sm text-gray-400">찜한 매장이 없습니다</p>
              <p className="text-xs text-gray-300">매장 상세에서 🩷 버튼을 눌러 찜해보세요</p>
            </div>
          ) : (
            <ul className="mt-2">
              {favorites.map((store) => (
                <li
                  key={store.id}
                  onClick={() => onStoreClick(store)}
                  className="flex items-center justify-between px-5 py-3 hover:bg-gray-50 cursor-pointer transition border-b border-gray-50 last:border-0"
                >
                  <div>
                    <p className="text-sm font-semibold">{store.name}</p>
                    <p className="text-xs text-gray-400">{store.address} · {store.menuName}</p>
                  </div>
                  <span className="text-sm font-bold text-brand-500 ml-3 whitespace-nowrap">
                    {store.price.toLocaleString("ko-KR")}원
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
