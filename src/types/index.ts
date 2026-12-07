// 매장 정보
export interface Store {
  id: number;
  name: string;
  address: string;
  lat: number;
  lng: number;
  lowestPrice: number;
  reportCount: number;
}

// 가격 제보
export interface PriceReport {
  id: number;
  storeId: number;
  storeName: string;
  storeAddress: string;
  price: number;
  reportedAt: string; // ISO 8601
}

// 공지사항
export interface Notice {
  id:      number;
  type:    "notice" | "event" | "new";
  title:   string;
  content: string | null;
  date:    string;
}

// 랭킹 아이템
export interface RankingItem {
  rank: number;
  store: Store;
  latestReport: PriceReport;
  isHot: boolean;
}

// 댓글
export interface Comment {
  id:       number;
  userId:   number | null;
  nickname: string;
  content:  string;
  timeAgo:  string;
  likes:    number;
  isLiked:  boolean;
}

// 매장 상세 (모달용)
export interface StoreDetail {
  id: number;
  name: string;
  address: string;
  price: number;
  menuName: string;
  reportedAt: string;
  memo?: string;
  imageUrl?: string;
  naverLink?: string;
  upVotes: number;
  downVotes: number;
  likeCount: number;
  comments: Comment[];
}
