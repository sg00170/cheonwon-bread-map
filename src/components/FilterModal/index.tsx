"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { FilterState } from "@/components/MapControls";

const PRICE_PRESETS = [900, 1000, 1500];

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filter: FilterState;
  onApply: (f: FilterState) => void;
}

export default function FilterModal({ isOpen, onClose, filter, onApply }: FilterModalProps) {
  const [maxPrice, setMaxPrice] = useState<string>(
    filter.maxPrice?.toString() ?? ""
  );

  const handleApply = () => {
    const val = maxPrice.trim() === "" ? null : Number(maxPrice);
    if (val !== null && (isNaN(val) || val <= 0)) return;
    onApply({ maxPrice: val });
  };

  const handleReset = () => {
    setMaxPrice("");
    onApply({ maxPrice: null });
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4 bg-black/30"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden">
        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-bold">필터</h2>
          <button onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-gray-100 transition text-gray-400">
            ✕
          </button>
        </div>

        <div className="px-5 py-5 space-y-5">
          {/* 최대 가격 */}
          <div>
            <label className="block text-sm font-bold mb-3">최대 가격</label>
            {/* 프리셋 버튼 */}
            <div className="flex gap-2 flex-wrap mb-3">
              {PRICE_PRESETS.map((p) => (
                <button
                  key={p}
                  onClick={() => setMaxPrice(p.toString())}
                  className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold border transition",
                    maxPrice === p.toString()
                      ? "bg-brand-500 border-brand-500 text-white"
                      : "border-gray-200 text-gray-600 hover:border-brand-400"
                  )}
                >
                  {p.toLocaleString("ko-KR")}원 이하
                </button>
              ))}
            </div>

            {/* 직접 입력 */}
            <div className="relative">
              <input
                type="number"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="직접 입력"
                min={1}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 pr-8 text-sm outline-none focus:border-brand-400"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-400">원</span>
            </div>
          </div>
        </div>

        {/* 하단 버튼 */}
        <div className="flex gap-2 px-5 pb-5">
          <button
            onClick={handleReset}
            className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm font-bold text-gray-500 hover:bg-gray-50 transition"
          >
            초기화
          </button>
          <button
            onClick={handleApply}
            className="flex-1 py-2.5 rounded-xl bg-brand-500 text-white text-sm font-bold hover:bg-brand-600 transition"
          >
            적용
          </button>
        </div>
      </div>
    </div>
  );
}
