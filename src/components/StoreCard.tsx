import React, { useState } from 'react';
import { MapPin, Navigation, Star, Store as StoreIcon } from 'lucide-react';
import { Store } from '../types';

interface StoreCardProps {
  store: Store;
  rating: { avg: number; count: number };
  onOpenStore: (storeId: string) => void;
  onNavigateToStore: (storeId: string) => void;
}

export const StoreCard: React.FC<StoreCardProps> = ({
  store,
  rating,
  onOpenStore,
  onNavigateToStore,
}) => {
  const [imgError, setImgError] = useState(false);

  const prices = store.products.map((p) => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const cover = store.interiorImages[0];

  return (
    <article className="sadarak-card sadarak-card-hover overflow-hidden flex flex-col h-full">
      {/* Mağaza interyer şəkli (4:3 sabit nisbət) */}
      <button
        type="button"
        onClick={() => onOpenStore(store.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFF6FF] block text-left cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
        aria-label={`${store.name} mağazasının səhifəsinə bax`}
      >
        {!imgError && cover ? (
          <img
            src={cover.url}
            alt={`${store.name} — mağaza interyeri`}
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            style={{ objectPosition: cover.objectPosition }}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#EFF6FF] to-[#E0F2FE] text-[#00469A] p-4">
            <StoreIcon className="w-10 h-10 mb-2 opacity-80" />
            <span className="font-heading font-semibold text-sm text-center">{store.name}</span>
          </div>
        )}

        {/* Aşağı scrim ilə sakit korpus və mağaza nömrəsi yazısı */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1A2A]/80 via-[#0B1A2A]/35 to-transparent px-4 pt-8 pb-3 flex items-end justify-between gap-2">
          <span className="text-xs font-semibold text-white tracking-wide">
            {store.korpus} · Sıra {store.sira} · {store.magazaNo}
          </span>
          {store.featuredLabel && (
            <span className="text-[11px] font-bold text-[#F7A614] tracking-wide">
              {store.featuredLabel}
            </span>
          )}
        </div>
      </button>

      {/* Kart məzmunu (Zero-Pill təmiz tipoqrafiya) */}
      <div className="p-5 flex flex-col flex-1">
        {/* Sakit üst metadata sətri */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C] mb-1.5">
          <span className="truncate font-medium text-[#00469A]">{store.categoryLabel}</span>
          <span className="inline-flex items-center gap-1 font-semibold text-[#0B1A2A] shrink-0 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-[#F7A614] text-[#F7A614]" />
            <span>{rating.avg.toFixed(1)}</span>
            <span className="font-normal text-[#5A6B7C]">({rating.count})</span>
          </span>
        </div>

        {/* Mağaza adı */}
        <button
          type="button"
          onClick={() => onOpenStore(store.id)}
          className="text-left group cursor-pointer focus-visible:outline-none"
        >
          <h3 className="font-heading text-[17px] font-bold text-[#0B1A2A] group-hover:text-[#00469A] transition-colors leading-snug">
            {store.name}
          </h3>
        </button>

        {/* Qısa təsvir */}
        <p className="text-sm text-[#5A6B7C] mt-1.5 line-clamp-2 leading-relaxed">
          {store.tagline}
        </p>

        {/* Qiymət aralığı və satış növü */}
        <div className="mt-4 pt-3.5 border-t border-[#0B1A2A]/8 flex items-center justify-between gap-2 text-xs">
          <div className="text-[#5A6B7C]">
            Qiymətlər:{' '}
            <span className="font-bold text-[#15803D] tabular-nums">
              {minPrice} ₼ – {maxPrice} ₼
            </span>
          </div>
          <span className="text-[#5A6B7C] shrink-0">
            {store.products.length} məhsul
          </span>
        </div>

        {/* Düymələr: İkincil (1px solid #00AEEF) + Xəritə marşrutu (Yaşıl güvən rəngi) */}
        <div className="mt-4 pt-1 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onOpenStore(store.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-[#00469A] bg-transparent border border-[#00AEEF] hover:bg-[#F0F9FF] rounded-[8px] transition-colors whitespace-nowrap cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#00AEEF]" />
            <span>Mağazaya bax</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateToStore(store.id)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[8px] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Mağazaya get</span>
          </button>
        </div>
      </div>
    </article>
  );
};
