"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { notices } from "@/lib/demoStores";
import { Notice } from "@/types";
import NoticeDetailModal from "@/components/NoticeDetailModal";

const BADGE: Record<Notice["type"], { style: string; label: string }> = {
  new:    { style: "bg-green-100 text-green-700",   label: "NEW"   },
  event:  { style: "bg-yellow-100 text-yellow-700", label: "이벤트" },
  notice: { style: "bg-brand-100 text-brand-500",   label: "공지"  },
};

interface NoticePanelProps { className?: string; }

export default function NoticePanel({ className }: NoticePanelProps = {}) {


  const [selectedNotice, setSelectedNotice] = useState<Notice | null>(null);

  return (
    <>
      <aside className={cn("w-[260px] min-w-[260px] bg-white border-r border-brand-200 flex flex-col overflow-hidden", className)}>
        {/* 타이틀 */}
        <div className="px-4 py-3 flex items-center gap-2 border-b border-brand-100">
          <span className="w-6 h-6 bg-brand-100 rounded-md flex items-center justify-center text-xs">📢</span>
          <span className="text-sm font-bold text-brand-500">공지사항</span>
        </div>

        {/* 목록 */}
        <ul className="flex-1 overflow-y-auto">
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

        <div className="border-t border-brand-100 px-4 py-3 bg-brand-50/40 space-y-2">
          <div className="rounded-xl border border-brand-100 bg-white px-3 py-3 space-y-1.5">
            <p className="text-[11px] font-bold text-brand-500">천원빵지도 소개</p>
            <p className="text-[11px] leading-relaxed text-gray-500">
              매장명·주소·메뉴로 검색할 수 있어요. 메뉴와 가격은 시연용이고, 찜 목록은 이 브라우저에 저장돼요.
            </p>
          </div>

          <p className="text-[10px] text-gray-400 leading-relaxed">
            © {new Date().getFullYear()} 천원빵지도
          </p>
        </div>
      </aside>

      {/* 공지 상세 모달 */}
      <NoticeDetailModal
        notice={selectedNotice}
        onClose={() => setSelectedNotice(null)}
      />
    </>
  );
}
