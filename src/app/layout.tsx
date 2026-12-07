import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "천원빵지도 · 빵집 찾기", description: "전국 빵집을 검색하고 지도에서 찾아 찜하는 포트폴리오 데모", icons: { icon: "/favicon.svg" }
};
export default function RootLayout({children}: {children: ReactNode}) {
  return <html lang="ko"><body className="bg-brand-50 text-[#3a2a1a] h-screen flex flex-col overflow-hidden">{children}</body></html>;
}
