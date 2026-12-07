"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "@/lib/toast";
import { StoreDetail } from "@/types";

declare global {
  interface Window { naver: any; }
}

interface NaverMapProps {
  stores: StoreDetail[];
  focus?: {lat: number | null; lng: number | null} | null;
  expandedIds: Set<number> | null;
  onGroupChange: (ids: Set<number> | null) => void;
  onStoreClick?: (store: StoreDetail) => void;
  onViewportChange?: (viewport: {
    swLat: number;
    swLng: number;
    neLat: number;
    neLng: number;
    zoom: number;
  }) => void;
}

// ── 클러스터링 ────────────────────────────────────────

interface Cluster {
  lat:    number;
  lng:    number;
  count:  number;
  stores: any[];
}

/** 줌 레벨별 그리드 셀 크기 (도 단위). 0이면 클러스터링 없음. */
function getCellSize(zoom: number): number {
  if (zoom <= 8)  return 2.0;
  if (zoom <= 10) return 0.3;
  if (zoom <= 11) return 0.1;
  if (zoom <= 12) return 0.05;
  if (zoom <= 13) return 0.02;
  if (zoom <= 14) return 0.01;
  if (zoom <= 15) return 0.004;
  return 0; // 줌 16 이상 → 개별 마커
}

function buildClusters(stores: any[], zoom: number): Cluster[] {
  const cellSize = getCellSize(zoom);

  // 클러스터링 없음 → 각 상점을 단독 클러스터로
  if (cellSize === 0) {
    return stores.map((s) => ({ lat: s.lat, lng: s.lng, count: 1, stores: [s] }));
  }

  const cells = new Map<string, any[]>();
  for (const store of stores) {
    const key = `${Math.floor(store.lat / cellSize)},${Math.floor(store.lng / cellSize)}`;
    if (!cells.has(key)) cells.set(key, []);
    cells.get(key)!.push(store);
  }

  return Array.from(cells.values()).map((group) => ({
    lat:    group.reduce((s, g) => s + g.lat, 0) / group.length,
    lng:    group.reduce((s, g) => s + g.lng, 0) / group.length,
    count:  group.length,
    stores: group,
  }));
}

// ── 마커 HTML ────────────────────────────────────────

function clusterIcon(count: number): string {
  const size = count < 10 ? 36 : count < 100 ? 42 : 50;
  return `<div style="
    width:${size}px;height:${size}px;border-radius:50%;
    background:#f97316;color:white;
    display:flex;align-items:center;justify-content:center;
    font-size:${count < 100 ? 13 : 11}px;font-weight:800;
    cursor:pointer;
    box-shadow:0 2px 10px rgba(249,115,22,0.5);
    border:3px solid white;
  ">${count}</div>`;
}

const BUBBLE_WIDTH = 120; // px — 고정 너비로 anchor 중앙값 확정

function storeIcon(name: string): string {
  const label = (name.length > 10 ? name.slice(0, 9) + "…" : name).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  // 고정 너비 컨테이너 → anchor x = BUBBLE_WIDTH/2 로 정확히 중앙 지정 가능
  return `<div style="
    width:${BUBBLE_WIDTH}px;
    display:flex;flex-direction:column;align-items:center;
    cursor:pointer;
  ">
    <div style="
      background:#f97316;color:white;
      padding:5px 11px;border-radius:8px;
      font-size:12px;font-weight:700;
      white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis;
      box-shadow:0 2px 8px rgba(249,115,22,0.45);
      border:2px solid white;
    ">${label}</div>
    <div style="
      width:0;height:0;
      border-left:6px solid transparent;
      border-right:6px solid transparent;
      border-top:7px solid #f97316;
      margin-top:-1px;flex-shrink:0;
    "></div>
    <div style="
      width:5px;height:5px;border-radius:50%;
      background:#c2410c;flex-shrink:0;
    "></div>
  </div>`;
}

// ── 컴포넌트 ─────────────────────────────────────────

export default function NaverMap({ stores, onStoreClick, onViewportChange, expandedIds, onGroupChange, focus }: NaverMapProps) {
  const mapRef          = useRef<HTMLDivElement>(null);
  const mapInstance     = useRef<any>(null);
  const markersRef      = useRef<any[]>([]);
  const onStoreClickRef = useRef(onStoreClick);
  const onViewportRef   = useRef(onViewportChange);
  const clientId        = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID ?? "";
  const [isLocating, setIsLocating] = useState(false);
  const [ready, setReady] = useState(false);
  const [zoom, setZoom] = useState(13);

  useEffect(() => { onStoreClickRef.current = onStoreClick; }, [onStoreClick]);
  useEffect(() => { onViewportRef.current = onViewportChange; }, [onViewportChange]);

  // 지도 초기화 (최초 1회)
  useEffect(() => {
    if (!clientId) return;

    function initMap() {
      const div = mapRef.current;
      if (!div || !window.naver?.maps || mapInstance.current) return;
      const map = new window.naver.maps.Map(div, {
        center: new window.naver.maps.LatLng(37.5691, 127.023),
        zoom: 13,
        minZoom: 7,   // 한반도 전체 수준 이하로는 축소 불가
        maxZoom: 17,  // ~50m 스케일
        mapTypeControl: false,
      });
      mapInstance.current = map;
      setReady(true);

      let previousZoom = map.getZoom();
      const emitViewport = () => {
        const bounds = map.getBounds();
        if (!bounds) return;
        const sw = bounds.getSW();
        const ne = bounds.getNE();
        const z  = map.getZoom();
        if(z < previousZoom) onGroupChange(null);
        previousZoom = z;
        setZoom(z);
        onViewportRef.current?.({
          swLat: Number(sw.lat().toFixed(5)),
          swLng: Number(sw.lng().toFixed(5)),
          neLat: Number(ne.lat().toFixed(5)),
          neLng: Number(ne.lng().toFixed(5)),
          zoom: z,
        });
      };

      window.naver.maps.Event.addListener(map, "idle", emitViewport);
      emitViewport();
    }

    let script = document.querySelector<HTMLScriptElement>("#naver-map-script");
    if (window.naver?.maps) initMap();
    else {
      if (!script) {
        script = document.createElement("script");
        script.id = "naver-map-script";
        script.src = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=" + encodeURIComponent(clientId);
        document.head.appendChild(script);
      }
      script.addEventListener("load", initMap);
    }
    return () => {
      script?.removeEventListener("load", initMap);
      mapInstance.current?.destroy();
      mapInstance.current = null;
    };
  }, [clientId, onGroupChange]);

  useEffect(() => {
    if (!focus?.lat || !focus.lng || !ready || !mapInstance.current) return;
    mapInstance.current.setZoom(15);
    mapInstance.current.setCenter(new window.naver.maps.LatLng(focus.lat,focus.lng));
  }, [focus, ready]);

  // 매장 목록 또는 줌이 바뀔 때 마커 갱신
  useEffect(() => {
    if (!mapInstance.current || !window.naver?.maps) return;

    // 기존 마커 제거
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    const validStores = (stores as any[]).filter((s) => s.lat && s.lng);
    const clusters = [...buildClusters(validStores.filter(s=>!expandedIds?.has(s.id)), zoom),
      ...buildClusters(validStores.filter(s=>expandedIds?.has(s.id)),16)];

    clusters.forEach((cluster) => {
      const isCluster = cluster.count > 1;
      const clusterHalf = cluster.count < 10 ? 18 : cluster.count < 100 ? 21 : 25;

      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(cluster.lat, cluster.lng),
        map:      mapInstance.current,
        title:    isCluster ? `${cluster.count}개 매장` : cluster.stores[0].name,
        icon: {
          content: isCluster ? clusterIcon(cluster.count) : storeIcon(cluster.stores[0].name),
          // 클러스터: 원 중심 / 단독 말풍선: 고정너비 중앙(x=60), 꼭짓점(y=44)
          // 버블(~30px) + 삼각형(7px) + 점(5px) + margin(-1px) = 41px → 여유 44
          anchor: isCluster
            ? new window.naver.maps.Point(clusterHalf, clusterHalf)
            : new window.naver.maps.Point(BUBBLE_WIDTH / 2, 44),
        },
      });

      window.naver.maps.Event.addListener(marker, "click", () => {
        if (!isCluster) {
          // 단독 매장 → 상세 모달
          onStoreClickRef.current?.(cluster.stores[0]);
          return;
        }

        // 클러스터 → 포함된 상점들의 bounds로 fitBounds
        const map = mapInstance.current;
        if (!map || !window.naver?.maps) return;

        const bounds = new window.naver.maps.LatLngBounds(
          new window.naver.maps.LatLng(cluster.stores[0].lat, cluster.stores[0].lng),
          new window.naver.maps.LatLng(cluster.stores[0].lat, cluster.stores[0].lng),
        );
        cluster.stores.forEach((s: any) => {
          bounds.extend(new window.naver.maps.LatLng(s.lat, s.lng));
        });
        onGroupChange(new Set(cluster.stores.map(s => s.id)));
        map.fitBounds(bounds, { top: 80, right: 40, bottom: 40, left: 40 });
      });

      markersRef.current.push(marker);
    });
  }, [stores, zoom, expandedIds, onGroupChange, ready]);

  const moveToCurrentLocation = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      toast("현재 위치를 지원하지 않는 브라우저입니다.", "error");
      return;
    }
    if (!mapInstance.current || !window.naver?.maps) {
      toast("지도가 아직 준비되지 않았습니다.", "error");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const latLng = new window.naver.maps.LatLng(position.coords.latitude, position.coords.longitude);
        mapInstance.current.setCenter(latLng);
        mapInstance.current.setZoom(15);
        new window.naver.maps.Marker({
          position: latLng,
          map: mapInstance.current,
          icon: {
            content: `<div style="
              width:16px;height:16px;border-radius:999px;
              background:#2563eb;border:3px solid white;
              box-shadow:0 2px 8px rgba(37,99,235,0.45);
            "></div>`,
            anchor: new window.naver.maps.Point(8, 8),
          },
        });
        setIsLocating(false);
      },
      (error) => {
        const message =
          error.code === error.PERMISSION_DENIED
            ? "위치 권한이 거부됐습니다. 브라우저 설정에서 위치 권한을 허용해주세요."
            : "현재 위치를 가져오지 못했습니다.";
        toast(message, "error");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  };

  // API 키 없음
  if (!clientId) {
    return (
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "#f5f0ea", textAlign: "center", padding: "24px", gap: "16px" }}>
        <span style={{ fontSize: "48px" }}>🗺️</span>
        <p style={{ fontWeight: 700 }}>네이버 지도 API 키가 필요해요</p>
        <code style={{ background: "white", padding: "8px 16px", borderRadius: "8px", fontSize: "13px", color: "#f97316" }}>
          NEXT_PUBLIC_NAVER_MAP_CLIENT_ID=your_client_id
        </code>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, position: "relative" }}>
      <div id="viewport" ref={mapRef} style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }} />
      <button
        onClick={moveToCurrentLocation}
        disabled={isLocating}
        className="absolute top-4 right-4 z-10 w-11 h-11 rounded-full bg-white text-[#2b3141] shadow-md border border-gray-200 hover:bg-gray-50 transition disabled:opacity-60"
        title="현위치로 이동"
      >
        📍
      </button>
    </div>
  );
}
