import type { StoreDetail, Notice } from "@/types";

interface RecordRow {
  name: string; address: string; lat: number | null; lng: number | null;
  menu_name: string; price: number; business_hours: string | null;
}
export interface DemoStore extends StoreDetail {
  lat: number | null; lng: number | null; hours: string | null;
}
export const favoriteKey = "cheonwon-seed-favorites-v1";
export const storeKey = (s: StoreDetail) => s.name + "|" + s.address;

export async function listStores(signal: AbortSignal): Promise<DemoStore[]> {
  const res = await fetch("/stores.json", { signal });
  if (!res.ok) throw new Error("매장 목록을 불러오지 못했어요.");
  const data: RecordRow[] = await res.json();
  return data.map((r, index) => ({
    id: index + 1, name: r.name, address: r.address, lat: r.lat, lng: r.lng,
    price: r.price, menuName: r.menu_name, hours: r.business_hours,
    reportedAt: "", upVotes: 0, downVotes: 0, likeCount: 0, comments: []
  }));
}

export const notices: Notice[] = [{
  id: 1, type: "notice", title: "지도에서 빵집 찾기", date: "",
  content: "숫자 마커를 누르면 근처 매장을 볼 수 있어요. 돋보기로 매장 이름이나 주소를 검색하고 하트로 저장하세요."
}, {
  id: 2, type: "notice", title: "데모 가격 안내", date: "",
  content: "메뉴와 가격은 필터 체험을 위한 예시입니다. 매장별 실제 판매 가격과 다를 수 있어요."
}];
