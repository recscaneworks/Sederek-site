import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  ShoppingBag,
  Star,
  Store as StoreIcon,
  X,
} from 'lucide-react';
import { Product, Store } from '../types';

interface ProductDetailModalProps {
  product: Product;
  store: Store;
  storeRating: { avg: number; count: number };
  onClose: () => void;
  onNavigateToStore: (storeId: string) => void;
  onOpenStorePage: (storeId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  store,
  storeRating,
  onClose,
  onNavigateToStore,
  onOpenStorePage,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(store.phone).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0B1A2A]/65 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
    >
      <div
        className="bg-white rounded-[12px] max-w-3xl w-full shadow-2xl overflow-hidden my-auto border border-[#0B1A2A]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Üst başlıq zolağı */}
        <div className="px-6 py-4 border-b border-[#0B1A2A]/10 flex items-center justify-between gap-4 bg-[#F8FAFC]">
          <div className="flex items-center gap-2 text-xs text-[#5A6B7C]">
            <span className="font-semibold text-[#00469A]">{store.categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span>{store.korpus}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-[#0B1A2A]">
              Sıra {store.sira}, Mağaza {store.magazaNo}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-[8px] inline-flex items-center justify-center text-[#5A6B7C] hover:bg-white hover:text-[#0B1A2A] transition-colors cursor-pointer"
            aria-label="Bağla"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Məhsul + Mağaza Lokasiyası Kontenti */}
        <div className="p-6 sm:p-7 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* SOL: Məhsul haqqında */}
            <div className="md:col-span-7 space-y-5">
              {/* Mağaza interyer fonu üzərində məhsul vizualı */}
              <div className="relative rounded-[10px] overflow-hidden border border-[#0B1A2A]/10 aspect-[16/10] bg-[#EFF6FF]">
                <img
                  src={store.interiorImages[0].url}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1A2A]/85 via-[#0B1A2A]/30 to-transparent flex flex-col justify-end p-4">
                  <div className="flex items-center gap-2 text-xs text-[#4ADE80] font-semibold">
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>{product.inStock ? 'Mağazada mövcuddur' : 'Sifarişlə'}</span>
                  </div>
                  <p className="text-white font-heading font-bold text-base mt-0.5 leading-snug">
                    {product.name}
                  </p>
                </div>
              </div>

              <div>
                <h2
                  id="product-modal-title"
                  className="font-heading text-xl sm:text-2xl font-bold text-[#0B1A2A] leading-tight"
                >
                  {product.name}
                </h2>

                {/* Qiymət Bloku */}
                <div className="mt-3 flex flex-wrap items-baseline gap-3">
                  <span className="font-heading text-3xl font-extrabold text-[#15803D] tabular-nums">
                    {product.price} ₼
                  </span>
                  {product.oldPrice && (
                    <span className="text-base text-[#5A6B7C] line-through tabular-nums">
                      {product.oldPrice} ₼
                    </span>
                  )}
                  <span className="text-sm text-[#5A6B7C]">/ {product.unit}</span>
                </div>

                {product.wholesaleNote && (
                  <p className="text-xs font-semibold text-[#E83E1C] mt-1.5">
                    Topdan təklif: {product.wholesaleNote}
                  </p>
                )}
              </div>

              <p className="text-sm text-[#5A6B7C] leading-relaxed">{product.description}</p>

              {/* Texniki Xüsusiyyətlər */}
              <div>
                <h3 className="text-xs font-semibold text-[#0B1A2A] tracking-wide mb-2">
                  XÜSUSİYYƏTLƏR
                </h3>
                <ul className="space-y-1.5">
                  {product.specs.map((spec, idx) => (
                    <li key={idx} className="text-sm text-[#5A6B7C] flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#16A34A] shrink-0" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* SAĞ: Mağaza Nömrəsi, Sırası, Lokasiya və Əlaqə Vasitələri */}
            <div className="md:col-span-5 flex flex-col justify-between bg-[#F8FAFC] rounded-[12px] p-5 border border-[#0B1A2A]/10">
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-bold text-[#00AEEF] tracking-wider block">
                    MƏHSULUN SATILDIĞI MAĞAZA
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenStorePage(store.id);
                    }}
                    className="font-heading text-lg font-bold text-[#0B1A2A] hover:text-[#00469A] transition-colors mt-0.5 text-left cursor-pointer"
                  >
                    {store.name}
                  </button>
                  <div className="flex items-center gap-1.5 mt-1 text-xs text-[#5A6B7C] tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F7A614] text-[#F7A614]" />
                    <span className="font-semibold text-[#0B1A2A]">{storeRating.avg.toFixed(1)}</span>
                    <span>({storeRating.count} rəy)</span>
                  </div>
                </div>

                {/* Dəqiq Sıra, Nömrə və Lokasiya */}
                <div className="pt-3.5 border-t border-[#0B1A2A]/10 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#E83E1C] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="text-xs text-[#5A6B7C] block">Mağaza sırası və nömrəsi</span>
                      <span className="font-bold text-[#0B1A2A]">
                        {store.korpus} · Sıra {store.sira} · Mağaza {store.magazaNo}
                      </span>
                      <span className="text-xs text-[#5A6B7C] block mt-0.5">
                        {store.floor} · {store.mapPosition.side === 'sol' ? 'Sol tərəf' : 'Sağ tərəf'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#00469A] shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <span className="text-xs text-[#5A6B7C] block">İş saatları</span>
                      <span className="font-medium text-[#0B1A2A]">{store.workingHours}</span>
                    </div>
                  </div>
                </div>

                {/* Əlaqə Vasitələri */}
                <div className="pt-3.5 border-t border-[#0B1A2A]/10 space-y-2.5">
                  <span className="text-[11px] font-bold text-[#5A6B7C] tracking-wider block">
                    ƏLAQƏ VASİTƏLƏRİ
                  </span>

                  <div className="flex items-center justify-between gap-2 bg-white px-3 py-2 rounded-[8px] border border-[#0B1A2A]/10">
                    <a
                      href={`tel:${store.phone.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#0B1A2A] hover:text-[#00469A] tabular-nums"
                    >
                      <Phone className="w-4 h-4 text-[#00469A]" />
                      <span>{store.phone}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="text-xs font-semibold text-[#00AEEF] hover:text-[#00469A] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'Ok' : 'Kopyala'}</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-[#5A6B7C] px-1">
                    <Instagram className="w-3.5 h-3.5 text-[#5A6B7C]" />
                    <span>{store.instagram}</span>
                  </div>
                </div>
              </div>

              {/* Aksiya Düymələri */}
              <div className="mt-5 pt-4 border-t border-[#0B1A2A]/10 space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToStore(store.id);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors cursor-pointer"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Xəritədə yerini göstər</span>
                </button>

                <a
                  href={`https://wa.me/${store.whatsapp.replace('+', '')}?text=${encodeURIComponent(
                    `Salam! Sədərək saytında «${product.name}» (${product.price} ₼) məhsulunu gördüm, mövcudluğu haqqında soruşmaq istəyirəm.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00469A] hover:bg-[#003373] rounded-[10px] transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp ilə yaz</span>
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenStorePage(store.id);
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#00469A] border border-[#00AEEF] bg-white hover:bg-[#F0F9FF] rounded-[10px] transition-colors cursor-pointer"
                >
                  <StoreIcon className="w-4 h-4 text-[#00AEEF]" />
                  <span>Mağaza səhifəsinə keç</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
