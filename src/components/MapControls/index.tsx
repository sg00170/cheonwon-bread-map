"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { useModalBack } from "@/hooks/useModalBack";
import FilterModal from "@/components/FilterModal";
import SearchModal from "@/components/SearchModal";
import FavoritesModal from "@/components/FavoritesModal";
import { StoreDetail } from "@/types";

export interface FilterState {
  maxPrice: number | null;
}

interface MapControlsProps {
  stores?: StoreDetail[];
  searchStores: StoreDetail[];
  favorites?: StoreDetail[];
  onStoreClick: (store: StoreDetail) => void;
  filter: FilterState;
  onFilterChange: (f: FilterState) => void;
  isMember?: boolean;
  onNoticeOpen?: () => void;
  onRankingOpen?: () => void;
}

// 아이콘 SVG
const SearchIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
  </svg>
);
const HeartIcon = ({ filled }: { filled?: boolean }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
  </svg>
);

type ModalType = "search" | "favorites" | "storeList" | "filter" | null;

export default function MapControls({
  stores = [],
  searchStores,
  favorites = [],
  onStoreClick,
  filter,
  onFilterChange,
  isMember = false,
  onNoticeOpen,
  onRankingOpen,
}: MapControlsProps) {
  const [openModal, setOpenModal] = useState<ModalType>(null);

  const toggle = (modal: ModalType) =>
    setOpenModal((cur) => (cur === modal ? null : modal));

  // 목록 모달 뒤로가기 닫기
  useModalBack(openModal === "storeList", () => setOpenModal(null));

  const primaryBtns = [
    { key: "search"    as const, icon: <SearchIcon />,              label: "검색" },
    { key: "favorites" as const, icon: <HeartIcon filled={false} />, label: "찜 목록" },
  ];

  const mobileBtns = [
    { key: "notice",    label: "공지사항", onClick: () => onNoticeOpen?.() },
    { key: "ranking",   label: "주변 매장",    onClick: () => onRankingOpen?.() },
    { key: "storeList", label: "목록",    onClick: () => toggle("storeList") },
  ];

  return (
    <>
      {/* 버튼 그룹 - 지도 좌측 상단 */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-2">
        {/* 1행: 검색 + 찜 (항상 표시, row) */}
        <div className="flex flex-row gap-2">
          <button onClick={() => toggle("filter")} className="rounded-full bg-white px-4 text-xs font-bold shadow-md">{filter.maxPrice ? filter.maxPrice.toLocaleString("ko-KR")+"원 이하" : "가격 필터"}</button>
          {primaryBtns.map((btn) => (
            <button
              key={btn.key}
              onClick={() => toggle(btn.key)}
              title={btn.label}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center shadow-md transition",
                openModal === btn.key
                  ? "bg-brand-500 text-white"
                  : "bg-[#2b3141] text-white hover:bg-[#3a4257]"
              )}
            >
              {btn.icon}
            </button>
          ))}
        </div>

        {/* 2행: 공지 · 랭킹 · 목록 (900px 이하에서만 표시) */}
        <div className="flex flex-row gap-2 min-[901px]:hidden">
          {mobileBtns.map((btn) => (
            <button
              key={btn.key}
              onClick={btn.onClick}
              className={cn(
                "h-8 px-3 rounded-full flex items-center justify-center shadow-md transition text-xs font-semibold whitespace-nowrap",
                openModal === btn.key
                  ? "bg-brand-500 text-white"
                  : "bg-[#2b3141] text-white hover:bg-[#3a4257]"
              )}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      {/* 검색 모달 */}
      {openModal === "filter" && <FilterModal isOpen filter={filter} onClose={()=>setOpenModal(null)} onApply={f=>{onFilterChange(f);setOpenModal(null);}} />}
      <SearchModal
        stores={searchStores}
        isOpen={openModal === "search"}
        onClose={() => setOpenModal(null)}
        onStoreClick={(store) => { onStoreClick(store); setOpenModal(null); }}
      />

      {/* 찜 목록 모달 */}
      <FavoritesModal
        isOpen={openModal === "favorites"}
        onClose={() => setOpenModal(null)}
        favorites={favorites}
        onStoreClick={(store) => { onStoreClick(store); setOpenModal(null); }}
        isMember={isMember}
      />

      {/* 매장 목록 모달 (모바일) */}
      {openModal === "storeList" && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40"
          onClick={(e) => e.target === e.currentTarget && setOpenModal(null)}
        >
          <div className="bg-white w-full rounded-t-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">
            {/* 핸들 */}
            <div className="flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 bg-gray-300 rounded-full" />
            </div>

            {/* 헤더 */}
            <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-shrink-0">
              <h2 className="text-sm font-bold">
                📍 현재 위치 매장{" "}
                <span className="text-gray-400 font-normal">{stores.length}개</span>
              </h2>
              <button
                onClick={() => setOpenModal(null)}
                className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-400"
              >
                ✕
              </button>
            </div>

            {/* 목록 */}
            <div className="overflow-y-auto flex-1 pb-4">
              {stores.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 gap-2">
                  <span className="text-3xl">🗺️</span>
                  <p className="text-sm text-gray-400">이 지역에 등록된 매장이 없어요</p>
                </div>
              ) : (
                <ul>
                  {stores.map((store) => (
                    <li
                      key={store.id}
                      onClick={() => { onStoreClick(store); setOpenModal(null); }}
                      className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 cursor-pointer transition border-b border-gray-50 last:border-0"
                    >
                      <div className="min-w-0 flex-1 pr-3">
                        <p className="text-sm font-semibold truncate">{store.name}</p>
                        <p className="text-xs text-gray-400 truncate">{store.address}</p>
                      </div>
                      <span className="text-sm font-bold text-brand-500 whitespace-nowrap">
                        {store.price.toLocaleString("ko-KR")}원
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
