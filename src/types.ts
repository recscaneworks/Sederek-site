export type CategoryId =
  | 'all'
  | 'oyuncaqlar'
  | 'meiset'
  | 'geyim'
  | 'elektronika'
  | 'xalca-tekstil'
  | 'parfumeriya';

export interface CategoryInfo {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  korpusHint: string;
}

export interface Product {
  id: string;
  storeId: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  price: number;
  oldPrice?: number;
  unit: string;
  wholesaleNote?: string;
  inStock: boolean;
  description: string;
  specs: string[];
  accentTint: string;
}

export interface StoreReview {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export interface InteriorPhoto {
  url: string;
  caption: string;
  objectPosition: string;
  scaleClass?: string;
}

export interface Store {
  id: string;
  name: string;
  category: Exclude<CategoryId, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  korpus: 'Korpus A' | 'Korpus B' | 'Korpus C' | 'Korpus D';
  sira: number;
  magazaNo: string;
  floor: string;
  workingHours: string;
  phone: string;
  whatsapp: string;
  instagram: string;
  saleType: 'Topdan və Pərakəndə' | 'Pərakəndə' | 'Topdan Satış';
  featuredLabel?: 'VIP' | 'Yeni' | 'Çox seçilən';
  baseRating: number;
  baseReviewCount: number;
  initialReviews: StoreReview[];
  interiorImages: InteriorPhoto[];
  mapPosition: {
    x: number;
    y: number;
    corridorNodeId: string;
    side: 'sol' | 'sağ';
  };
  products: Product[];
}

export interface MapPoint {
  x: number;
  y: number;
}

export interface MapNode {
  id: string;
  x: number;
  y: number;
  label: string;
  corridor: string;
}

export interface EntranceGate {
  id: string;
  name: string;
  subtitle: string;
  nodeId: string;
  x: number;
  y: number;
}

export interface RouteStep {
  instruction: string;
  distanceMeters: number;
  direction: 'start' | 'straight' | 'left' | 'right' | 'arrive';
}

export interface ComputedRoute {
  points: MapPoint[];
  totalMeters: number;
  estimatedMinutes: number;
  steps: RouteStep[];
  targetStore: Store;
}

export type ActiveView = 'stores' | 'map' | 'products' | 'guide' | 'store-detail';

export type SortOption = 'rating-desc' | 'price-asc' | 'price-desc' | 'category-asc' | 'sira-asc';
