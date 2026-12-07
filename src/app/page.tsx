"use client";

import { useEffect, useMemo, useState } from "react";
import Header from "@/components/Header";
import NoticePanel from "@/components/NoticePanel";
import RankingPanel from "@/components/RankingPanel";
import NaverMap from "@/components/NaverMap";
import MapControls, { type FilterState } from "@/components/MapControls";
import StoreDetailModal from "@/components/StoreDetailModal";
import MobileNoticeModal from "@/components/ui/MobileNoticeModal";
import MobileRankingModal from "@/components/ui/MobileRankingModal";
import ToastContainer from "@/components/Toast";
import { toast } from "@/lib/toast";
import { favoriteKey, listStores, storeKey, type DemoStore } from "@/lib/demoStores";
import type { StoreDetail } from "@/types";

type Bounds = { swLat: number; swLng: number; neLat: number; neLng: number };

export default function HomePage() {
  const [stores, setStores] = useState<DemoStore[]>([]);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<FilterState>({maxPrice:null});
  const [bounds, setBounds] = useState<Bounds | null>(null);
  const [group, setGroup] = useState<Set<number> | null>(null);
  const [current, setCurrent] = useState<DemoStore | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [mobile, setMobile] = useState<"notice" | "list" | null>(null);

  useEffect(() => {
    if (location.hostname==="127.0.0.1") {
      const url=new URL(location.href); url.hostname="localhost"; location.replace(url); return;
    }
    const request = new AbortController();
    listStores(request.signal).then(setStores).catch(() => {
      if (!request.signal.aborted) setError("매장 정보를 불러오지 못했어요. 새로고침해 주세요.");
    });
    function readSaved() {
      try {
        const ids: unknown = JSON.parse(localStorage.getItem(favoriteKey) || "[]");
        setSaved(Array.isArray(ids) ? ids.filter(id=>typeof id==="string") : []);
      } catch { setSaved([]); }
    }
    function sync(e: StorageEvent) { if (!e.key || e.key===favoriteKey) readSaved(); }
    readSaved();
    window.addEventListener("storage",sync);
    return () => {request.abort(); window.removeEventListener("storage",sync);};
  }, []);

  const matching = useMemo(()=>stores.filter(s=>filter.maxPrice===null || s.price<=filter.maxPrice),[stores,filter]);
  const nearby = useMemo(()=>matching.filter(s=>group ? group.has(s.id) : (!bounds || (
    s.lat !== null && s.lng !== null && s.lat>=bounds.swLat && s.lat<=bounds.neLat && s.lng>=bounds.swLng && s.lng<=bounds.neLng
  ))),[matching,bounds,group]);
  const favorites = stores.filter(s=>saved.includes(storeKey(s)));
  function openStore(s: StoreDetail) {setCurrent(stores.find(row=>row.id===s.id) ?? null);}
  function toggle(s: DemoStore) {
    const key=storeKey(s);
    const next=saved.includes(key) ? saved.filter(id=>id!==key) : [...saved,key];
    setSaved(next);
    try {localStorage.setItem(favoriteKey, JSON.stringify(next));}
    catch {toast("이번 방문 동안만 찜이 유지됩니다.","info");}
  }

  return <>
    <Header />
    {error && <p role="alert">{error}</p>}
    <main className="flex flex-1 min-h-0 overflow-hidden">
      <NoticePanel className="hidden min-[901px]:flex" />
      <div className="relative flex-1 flex min-w-0">
        <NaverMap focus={current} stores={matching} onViewportChange={setBounds} expandedIds={group} onGroupChange={setGroup} onStoreClick={openStore} />
        <MapControls stores={nearby} searchStores={matching} favorites={favorites} onStoreClick={openStore}
          filter={filter} onFilterChange={f=>{setFilter(f);setGroup(null);}}
          onNoticeOpen={()=>setMobile("notice")} onRankingOpen={()=>setMobile("list")} />
        {group && <button className="absolute bottom-4 left-4 rounded-full px-4 py-2 bg-white text-sm shadow" onClick={()=>setGroup(null)}>선택한 매장 {group.size}곳 · 선택 해제</button>}
      </div>
      <RankingPanel stores={nearby} onStoreClick={i=>openStore(nearby[i])} className="hidden min-[901px]:flex" />
    </main>
    {current && <StoreDetailModal store={current} liked={saved.includes(storeKey(current))} onClose={()=>setCurrent(null)} onToggle={()=>toggle(current)} />}
    <MobileNoticeModal isOpen={mobile==="notice"} onClose={()=>setMobile(null)} />
    <MobileRankingModal isOpen={mobile==="list"} onClose={()=>setMobile(null)} stores={nearby} onStoreClick={i=>{openStore(nearby[i]);setMobile(null);}} />
    <ToastContainer />
  </>;
}
