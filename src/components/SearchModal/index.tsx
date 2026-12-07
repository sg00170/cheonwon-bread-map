"use client";

import { useState, useEffect, useMemo } from "react";
import { useModalBack } from "@/hooks/useModalBack";


import { StoreDetail } from "@/types";

interface SearchModalProps {
  stores: StoreDetail[];
  isOpen: boolean;
  onClose: () => void;
  onStoreClick: (store: StoreDetail) => void;
}

export default function SearchModal({ stores, isOpen, onClose, onStoreClick }: SearchModalProps) {
  useModalBack(isOpen, onClose);

  const [query, setQuery]         = useState("");
  const [debounced, setDebounced] = useState("");

  // 300ms 디바운스
  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 300);
    return () => clearTimeout(t);
  }, [query]);

  // 모달 닫힐 때 초기화
  useEffect(() => {
    if (!isOpen) { setQuery(""); setDebounced(""); }
  }, [isOpen]);

  const results = useMemo(() => {
    const q = debounced.toLocaleLowerCase();
    return stores.filter(s => [s.name, s.address, s.menuName].some(t => t.toLocaleLowerCase().includes(q)));
  }, [stores, debounced]);
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/30"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        {/* 검색 입력 */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="매장명, 주소, 메뉴명으로 검색"
            className="flex-1 text-sm outline-none placeholder:text-gray-300"
          />
          {query && (
            <button onClick={() => setQuery("")} className="text-gray-300 hover:text-gray-500 transition text-lg">×</button>
          )}
        </div>

        {/* 결과 */}
        <div className="max-h-80 overflow-y-auto">
          {debounced === "" ? (
            <p className="text-sm text-gray-400 text-center py-8">매장명, 주소, 메뉴명을 입력하세요</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">"{query}"에 해당하는 매장이 없습니다</p>
          ) : (
            <ul>
              {results.map((store) => (
                <li
                  key={store.id}
                  onClick={() => { onStoreClick(store); onClose(); }}
                  className="flex items-center justify-between px-4 py-3 hover:bg-gray-50 cursor-pointer transition border-b border-gray-50 last:border-0"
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
