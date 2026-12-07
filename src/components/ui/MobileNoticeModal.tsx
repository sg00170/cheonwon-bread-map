"use client";

import { useState } from "react";
import { useModalBack } from "@/hooks/useModalBack";
import { cn } from "@/lib/utils";
import { notices } from "@/lib/demoStores";
import { Notice } from "@/types";
import NoticeDetailModal from "@/components/NoticeDetailModal";

const BADGE: Record<Notice["type"], { style: string; label: string }> = {
  new:    { style: "bg-green-100 text-green-700",   label: "NEW"   },
  event:  { style: "bg-yellow-100 text-yellow-700", label: "이벤트" },
  notice: { style: "bg-brand-100 text-brand-500",   label: "공지"  },
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function MobileNoticeModal({ isOpen, onClose }: Props) {
  useModalBack(isOpen, onClose);


  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  if (!isOpen) return null;

  return (
    <>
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
          <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-brand-100 rounded-md flex items-center justify-center text-xs">📢</span>
              <h2 className="text-sm font-bold text-brand-500">공지사항</h2>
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
            {notices.map((notice) => (
              <li
                key={notice.id}
                onClick={() => setSelectedNotice(notice)}
                className="px-4 py-2.5 border-b border-brand-50 hover:bg-brand-50 cursor-pointer transition"
              >
                <span className={cn(
                  "inline-block text-[10px] font-bold px-1.5 py-0.5 rounded mb-1",
                  BADGE[notice.type].style
                )}>
                  {BADGE[notice.type].label}
                </span>
                <p className="text-[13px] font-medium leading-snug mb-1">{notice.title}</p>
                <p className="text-[11px] text-gray-400">{notice.date}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <NoticeDetailModal notice={selectedNotice} onClose={() => setSelectedNotice(null)} />
    </>
  );
}
