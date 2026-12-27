import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
  Send,
  ShoppingBag,
  Star,
  Store as StoreIcon,
  X,
} from 'lucide-react';
import { Product, Store, StoreReview } from '../types';

interface StoreDetailViewProps {
  store: Store;
  rating: { avg: number; count: number };
  reviews: StoreReview[];
  onBack: () => void;
  onNavigateToStore: (storeId: string) => void;
  onSelectProduct: (product: Product) => void;
  onAddReview: (storeId: string, rating: number, author: string, comment: string) => void;
}

export const StoreDetailView: React.FC<StoreDetailViewProps> = ({
  store,
  rating,
  reviews,
  onBack,
  onNavigateToStore,
  onSelectProduct,
  onAddReview,
}) => {
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [productSort, setProductSort] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [copiedPhone, setCopiedPhone] = useState(false);

  // 5-ulduzlu qiymətləndirmə forması
  const [hoverStars, setHoverStars] = useState(0);
  const [selectedStars, setSelectedStars] = useState(0);
  const [reviewerName, setReviewerName] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSubmitted, setReviewSubmitted] = useState(false);

  const activePhoto = store.interiorImages[activePhotoIdx] || store.interiorImages[0];

  const sortedProducts = useMemo(() => {
    const list = [...store.products];
    if (productSort === 'price-asc') list.sort((a, b) => a.price - b.price);
    if (productSort === 'price-desc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [store.products, productSort]);

  const handleCopyPhone = () => {
    navigator.clipboard?.writeText(store.phone).catch(() => {});
    setCopiedPhone(true);
    setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedStars < 1) return;
    onAddReview(
      store.id,
      selectedStars,
      reviewerName.trim() || 'Sədərək Alıcısı',
      reviewComment.trim() || `${selectedStars} ulduzla qiymətləndirildi.`
    );
    setSelectedStars(0);
    setReviewerName('');
    setReviewComment('');
    setReviewSubmitted(true);
    setTimeout(() => setReviewSubmitted(false), 4000);
  };

  const starLabels: Record<number, string> = {
    1: 'Zəif',
    2: 'Orta',
    3: 'Yaxşı',
    4: 'Çox yaxşı',
    5: 'Əla!',
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Geri qayıt və Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#00469A] hover:text-[#003373] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Bütün mağazalara qayıt</span>
        </button>

        <nav className="text-xs text-[#5A6B7C] flex items-center gap-2" aria-label="Yol">
          <span>Sədərək</span>
          <span aria-hidden="true">/</span>
          <span>{store.korpus}</span>
          <span aria-hidden="true">/</span>
          <span className="text-[#0B1A2A] font-medium">{store.name}</span>
        </nav>
      </div>

      {/* Üst 2-sütunlu Mağaza Profili: Sol = İnteryer Qalereyası, Sağ = Ünvan, Əlaqə və "Mağazaya get" */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch mb-10">
        {/* SOL: Mağazanın İnteryer Şəkilləri Qalereyası */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="relative aspect-[4/3] w-full rounded-[12px] overflow-hidden bg-[#EFF6FF] sadarak-card cursor-zoom-in group text-left"
            aria-label="İnteryer şəklini böyüt"
          >
            <img
              src={activePhoto.url}
              alt={`${store.name} — ${activePhoto.caption}`}
              referrerPolicy="no-referrer"
              style={{ objectPosition: activePhoto.objectPosition }}
              className={`w-full h-full object-cover transition-transform duration-300 ${
                activePhoto.scaleClass || ''
              }`}
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0B1A2A]/80 via-[#0B1A2A]/35 to-transparent px-5 pt-10 pb-4 flex items-end justify-between gap-4">
              <div>
                <span className="text-[11px] font-semibold text-[#00AEEF] tracking-wide block">
                  MAĞAZA İNTERYERİ ({activePhotoIdx + 1}/{store.interiorImages.length})
                </span>
                <p className="text-sm font-semibold text-white mt-0.5">{activePhoto.caption}</p>
              </div>
              <span className="text-xs text-white/85 font-medium shrink-0 hidden sm:inline">
                Böyütmək üçün klikləyin
              </span>
            </div>
          </button>

          {/* İnteryer Thumbnail Seçicisi */}
          <div className="grid grid-cols-3 gap-3">
            {store.interiorImages.map((photo, idx) => {
              const isActive = idx === activePhotoIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`relative aspect-[4/3] rounded-[10px] overflow-hidden border-2 transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#00469A] ring-2 ring-[#00AEEF]/35'
                      : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={photo.url}
                    alt={photo.caption}
                    referrerPolicy="no-referrer"
                    style={{ objectPosition: photo.objectPosition }}
                    className={`w-full h-full object-cover ${photo.scaleClass || ''}`}
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-[#0B1A2A]/65 text-white text-[10px] font-medium px-2 py-1 truncate">
                    Görünüş {idx + 1}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* SAĞ: Mağaza Məlumatları, Lokasiya, Əlaqə və "Mağazaya get" */}
        <div className="lg:col-span-5 sadarak-card p-6 sm:p-7 flex flex-col justify-between bg-white">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A6B7C] mb-2">
              <span className="font-semibold text-[#00469A]">{store.categoryLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{store.saleType}</span>
              {store.featuredLabel && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-bold text-[#F7A614]">{store.featuredLabel}</span>
                </>
              )}
            </div>

            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1A2A] leading-tight [text-wrap:balance]">
              {store.name}
            </h1>

            {/* Reytinq xülasəsi */}
            <div className="flex items-center gap-2.5 mt-3">
              <div className="flex items-center gap-0.5" aria-label={`Reytinq ${rating.avg.toFixed(1)} ulduz`}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(rating.avg)
                        ? 'fill-[#F7A614] text-[#F7A614]'
                        : 'text-slate-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm font-bold text-[#0B1A2A] tabular-nums">
                {rating.avg.toFixed(1)}
              </span>
              <span className="text-sm text-[#5A6B7C] tabular-nums">
                ({rating.count} müştəri qiymətləndirməsi)
              </span>
            </div>

            <p className="text-sm text-[#5A6B7C] leading-relaxed mt-4">{store.description}</p>

            {/* Dəqiq Ünvan & Lokasiya Bloku */}
            <div className="mt-6 pt-5 border-t border-[#0B1A2A]/10 space-y-3.5">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-[#00469A] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-[#5A6B7C] block">Sədərək daxilində ünvan</span>
                  <span className="text-[15px] font-bold text-[#0B1A2A]">
                    {store.korpus} · Sıra {store.sira} · Mağaza {store.magazaNo}
                  </span>
                  <span className="text-xs text-[#5A6B7C] block mt-0.5">
                    {store.floor} ({store.mapPosition.side === 'sol' ? 'Dəhlizin sol tərəfi' : 'Dəhlizin sağ tərəfi'})
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#00AEEF] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-[#5A6B7C] block">İş saatları</span>
                  <span className="text-sm font-semibold text-[#0B1A2A]">{store.workingHours}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-[#00469A] shrink-0 mt-0.5" />
                <div className="flex-1">
                  <span className="text-xs text-[#5A6B7C] block">Əlaqə nömrəsi</span>
                  <div className="flex items-center gap-3">
                    <a
                      href={`tel:${store.phone.replace(/\s+/g, '')}`}
                      className="text-sm font-semibold text-[#0B1A2A] hover:text-[#00469A] tabular-nums"
                    >
                      {store.phone}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="text-xs font-semibold text-[#00AEEF] hover:text-[#00469A] cursor-pointer"
                    >
                      {copiedPhone ? 'Kopyalandı ✓' : 'Kopyala'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Instagram className="w-5 h-5 text-[#5A6B7C] shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs text-[#5A6B7C] block">Sosial şəbəkə</span>
                  <span className="text-sm font-medium text-[#0B1A2A]">{store.instagram}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Əsas "Mağazaya get" (Xəritədə ox trayektoriyası ilə) + Əlaqə düymələri */}
          <div className="mt-6 pt-5 border-t border-[#0B1A2A]/10 space-y-2.5">
            <button
              type="button"
              onClick={() => onNavigateToStore(store.id)}
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3.5 text-[15px] font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors cursor-pointer shadow-sm"
            >
              <Navigation className="w-5 h-5" />
              <span>Mağazaya get — Xəritədə yol göstər</span>
            </button>

            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:${store.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#00469A] hover:bg-[#003373] rounded-[10px] transition-colors"
              >
                <Phone className="w-4 h-4" />
                <span>Zəng et</span>
              </a>
              <a
                href={`https://wa.me/${store.whatsapp.replace('+', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#00469A] border border-[#00AEEF] hover:bg-[#F0F9FF] rounded-[10px] transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#00AEEF]" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Mağazanın Məhsulları Bölməsi */}
      <section className="mb-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0B1A2A]">
              Mağazadakı məhsullar ({store.products.length})
            </h2>
            <p className="text-sm text-[#5A6B7C] mt-0.5">
              İstənilən məhsula klikləyərək qiymət, mağaza sırası, lokasiya və əlaqə məlumatlarına baxın.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="store-product-sort" className="text-xs font-medium text-[#5A6B7C]">
              Sıralama:
            </label>
            <select
              id="store-product-sort"
              value={productSort}
              onChange={(e) => setProductSort(e.target.value as 'default' | 'price-asc' | 'price-desc')}
              className="px-3 py-2 text-sm bg-white border border-[#0B1A2A]/15 rounded-[8px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
            >
              <option value="default">Standart</option>
              <option value="price-asc">Qiymət: Ucuzdan bahaya</option>
              <option value="price-desc">Qiymət: Bahadan ucuza</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {sortedProducts.map((product) => (
            <button
              key={product.id}
              type="button"
              onClick={() => onSelectProduct(product)}
              className="sadarak-card sadarak-card-hover p-5 text-left flex flex-col justify-between cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
            >
              <div>
                {/* Məhsul vizual başlığı */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C] mb-3">
                  <span className="font-medium text-[#00469A]">
                    {store.korpus} · Sıra {store.sira} · {store.magazaNo}
                  </span>
                  <span className="font-medium text-[#0B1A2A]">{product.unit}</span>
                </div>

                <div className="flex items-start gap-3.5">
                  <div
                    className="w-12 h-12 rounded-[10px] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: `${product.accentTint}14`, color: product.accentTint }}
                  >
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-heading text-[16px] font-bold text-[#0B1A2A] group-hover:text-[#00469A] transition-colors leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#5A6B7C] mt-1.5 line-clamp-2 leading-relaxed">
                      {product.description}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#0B1A2A]/8 flex items-end justify-between gap-2">
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-heading text-xl font-extrabold text-[#15803D] tabular-nums">
                      {product.price} ₼
                    </span>
                    {product.oldPrice && (
                      <span className="text-xs text-[#5A6B7C] line-through tabular-nums">
                        {product.oldPrice} ₼
                      </span>
                    )}
                  </div>
                  {product.wholesaleNote && (
                    <span className="text-[11px] font-semibold text-[#E83E1C] block mt-0.5">
                      {product.wholesaleNote}
                    </span>
                  )}
                </div>

                <span className="text-xs font-semibold text-[#00469A] group-hover:text-[#00AEEF] transition-colors whitespace-nowrap">
                  Ətraflı bax →
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* İstifadəçi 5-Ulduzlu Qiymətləndirmə və Rəylər Bölməsi */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SOL: 5 Ulduzlu Qiymət Vermə Forması */}
        <div className="lg:col-span-5 sadarak-card p-6 bg-white">
          <h2 className="font-heading text-xl font-bold text-[#0B1A2A]">
            Bu mağazanı qiymətləndirin
          </h2>
          <p className="text-sm text-[#5A6B7C] mt-1">
            Alış-veriş təcrübənizi 5 ulduz üzərindən paylaşın — digər alıcılar üçün faydalı olsun.
          </p>

          <form onSubmit={handleReviewSubmit} className="mt-5 space-y-4">
            <div>
              <span className="text-xs font-semibold text-[#0B1A2A] block mb-2">
                Ulduz seçiminiz *
              </span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const active = star <= (hoverStars || selectedStars);
                  return (
                    <button
                      key={star}
                      type="button"
                      onMouseEnter={() => setHoverStars(star)}
                      onMouseLeave={() => setHoverStars(0)}
                      onClick={() => setSelectedStars(star)}
                      className="p-1 rounded-md cursor-pointer transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7A614]"
                      aria-label={`${star} ulduz ver`}
                    >
                      <Star
                        className={`w-8 h-8 transition-colors ${
                          active ? 'fill-[#F7A614] text-[#F7A614]' : 'text-slate-300'
                        }`}
                      />
                    </button>
                  );
                })}
                {(hoverStars || selectedStars) > 0 && (
                  <span className="text-sm font-semibold text-[#0B1A2A] ml-1">
                    {starLabels[hoverStars || selectedStars]}
                  </span>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="reviewer-name" className="text-xs font-semibold text-[#0B1A2A] block mb-1.5">
                Adınız (istəyə bağlı)
              </label>
              <input
                id="reviewer-name"
                type="text"
                value={reviewerName}
                onChange={(e) => setReviewerName(e.target.value)}
                placeholder="Məsələn: Anar Əliyev"
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[10px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white"
              />
            </div>

            <div>
              <label htmlFor="review-comment" className="text-xs font-semibold text-[#0B1A2A] block mb-1.5">
                Rəyiniz (istəyə bağlı)
              </label>
              <textarea
                id="review-comment"
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Qiymətlər, keyfiyyət və xidmət haqqında fikriniz..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[10px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white resize-none"
              />
            </div>

            <button
              type="submit"
              disabled={selectedStars < 1}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-[#00469A] hover:bg-[#003373] disabled:opacity-45 disabled:cursor-not-allowed rounded-[10px] transition-colors cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Qiyməti göndər</span>
            </button>

            {reviewSubmitted && (
              <div className="flex items-center gap-2 text-sm font-medium text-[#15803D] bg-[#ECFDF5] border border-[#16A34A]/20 px-3.5 py-2.5 rounded-[8px]">
                <Check className="w-4 h-4 text-[#16A34A]" />
                <span>Təşəkkür edirik! Qiymətləndirməniz əlavə olundu.</span>
              </div>
            )}
          </form>
        </div>

        {/* SAĞ: Müştəri Rəyləri Siyahısı */}
        <div className="lg:col-span-7 sadarak-card p-6 bg-white">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#0B1A2A]/10">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#0B1A2A]">
                Müştəri rəyləri
              </h2>
              <p className="text-xs text-[#5A6B7C] mt-0.5 tabular-nums">
                Orta reytinq: {rating.avg.toFixed(1)} / 5.0 · Ümumi {rating.count} qiymətləndirmə
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 text-2xl font-heading font-extrabold text-[#0B1A2A] tabular-nums">
              <Star className="w-6 h-6 fill-[#F7A614] text-[#F7A614]" />
              <span>{rating.avg.toFixed(1)}</span>
            </div>
          </div>

          <div className="divide-y divide-[#0B1A2A]/8 mt-2">
            {reviews.map((rev) => (
              <div key={rev.id} className="py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#0B1A2A]">{rev.author}</span>
                  <span className="text-xs text-[#5A6B7C]">{rev.date}</span>
                </div>
                <div className="flex items-center gap-0.5 mt-1">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'fill-[#F7A614] text-[#F7A614]' : 'text-slate-300'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-[#5A6B7C] mt-2 leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* İnteryer Şəkil Lightbox Modalı */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#0B1A2A]/90 flex items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Mağaza interyer şəkli"
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-[12px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#0B1A2A]/10">
              <div className="flex items-center gap-2">
                <StoreIcon className="w-4 h-4 text-[#00469A]" />
                <span className="font-heading font-bold text-sm text-[#0B1A2A]">
                  {store.name} — {activePhoto.caption}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[#5A6B7C] hover:bg-[#F8FAFC] hover:text-[#0B1A2A] cursor-pointer"
                aria-label="Bağla"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[4/3] w-full bg-[#0B1A2A] overflow-hidden">
              <img
                src={activePhoto.url}
                alt={activePhoto.caption}
                referrerPolicy="no-referrer"
                style={{ objectPosition: activePhoto.objectPosition }}
                className={`w-full h-full object-cover ${activePhoto.scaleClass || ''}`}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
