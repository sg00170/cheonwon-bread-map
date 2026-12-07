"use client";

import { cn } from "@/lib/utils";
import { Notice } from "@/types";
import { useModalBack } from "@/hooks/useModalBack";

const BADGE: Record<Notice["type"], { style: string; label: string }> = {
  new:    { style: "bg-green-100 text-green-700",   label: "NEW"   },
  event:  { style: "bg-yellow-100 text-yellow-700", label: "이벤트" },
  notice: { style: "bg-brand-100 text-brand-500",   label: "공지"  },
};

interface NoticeDetailModalProps {
  notice: Notice | null;
  onClose: () => void;
}

export default function NoticeDetailModal({ notice, onClose }: NoticeDetailModalProps) {
  useModalBack(notice !== null, onClose);

  if (!notice) return null;

  const badge = BADGE[notice.type];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white w-full sm:w-[480px] sm:rounded-2xl rounded-t-2xl max-h-[80vh] flex flex-col overflow-hidden shadow-2xl">

        {/* 핸들 (모바일) */}
        <div className="sm:hidden flex justify-center pt-3 pb-1 flex-shrink-0">
          <div className="w-10 h-1 bg-gray-300 rounded-full" />
        </div>

        {/* 헤더 */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 bg-brand-100 rounded-md flex items-center justify-center text-xs">📢</span>
            <span className="text-sm font-bold text-brand-500">공지사항</span>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition text-lg"
          >
            ×
          </button>
        </div>

        {/* 본문 */}
        <div className="overflow-y-auto flex-1 px-5 py-5 space-y-3">
          {/* 배지 + 날짜 */}
          <div className="flex items-center justify-between">
            <span className={cn(
              "inline-block text-[11px] font-bold px-2 py-0.5 rounded-full",
              badge.style
            )}>
              {badge.label}
            </span>
            <span className="text-xs text-gray-400">{notice.date}</span>
          </div>

          {/* 제목 */}
          <h2 className="text-base font-extrabold text-gray-900 leading-snug">
            {notice.title}
          </h2>

          {/* 구분선 */}
          <div className="border-t border-gray-100" />

          {/* 내용 */}
          {notice.content ? (
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {notice.content}
            </p>
          ) : (
            <p className="text-sm text-gray-400 text-center py-4">내용이 없습니다.</p>
          )}
        </div>

        {/* 닫기 버튼 */}
        <div className="px-5 py-4 border-t border-gray-100 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-brand-500 text-white text-sm font-bold rounded-xl hover:bg-brand-600 transition"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
