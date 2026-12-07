"use client";
import { cn } from "@/lib/utils";
export default function Header() {
  return (
    <header className={cn(
      "bg-brand-500 text-white px-5 h-[52px]",
      "flex items-center justify-between flex-shrink-0 z-10",
      "shadow-[0_2px_8px_rgba(249,115,22,0.3)]"
    )}>
      {/* 로고 */}
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
          🍞 천원빵지도
          <span className="bg-white text-brand-500 text-[11px] font-bold px-2 py-0.5 rounded-full">
            BETA
          </span>
        </div>
        <span className="text-xs opacity-80 ml-1 hidden sm:block">전국 저렴한 빵집을 한눈에!</span>
      </div>

      <span className="rounded-lg border border-white/50 px-3 py-1 text-xs">포트폴리오 데모</span>
    </header>
  );
}
