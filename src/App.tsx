import React, { useEffect, useMemo, useState } from 'react';
import {
  Compass,
  MapPin,
  Search,
  SlidersHorizontal,
  Star,
  X,
} from 'lucide-react';
import { GuideSection } from './components/GuideSection';
import { Header } from './components/Header';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductsDirectoryView } from './components/ProductsDirectoryView';
import { SadarakLogo } from './components/SadarakLogo';
import { SadarakMap } from './components/SadarakMap';
import { StoreCard } from './components/StoreCard';
import { StoreDetailView } from './components/StoreDetailView';
import { CATEGORIES, INITIAL_STORES } from './data/stores';
import { ActiveView, CategoryId, Product, SortOption, Store, StoreReview } from './types';

const STORAGE_KEY_REVIEWS = 'sadarak_user_reviews_v1';

type UserReviewsMap = Record<string, StoreReview[]>;

function loadStoredReviews(): UserReviewsMap {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_REVIEWS);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('stores');
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [mapTargetStoreId, setMapTargetStoreId] = useState<string | null>(null);

  // Modal state for Product Detail
  const [activeProductModal, setActiveProductModal] = useState<{
    product: Product;
    store: Store;
  } | null>(null);

  // Search, Category, Korpus, Rating & Sort filters for the main Stores Directory
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategoryId>('all');
  const [korpusFilter, setKorpusFilter] = useState<string>('all');
  const [minRatingFilter, setMinRatingFilter] = useState<number>(0);
  const [sortOption, setSortOption] = useState<SortOption>('rating-desc');

  // Persisted user ratings/reviews
  const [userReviews, setUserReviews] = useState<UserReviewsMap>(() => loadStoredReviews());

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REVIEWS, JSON.stringify(userReviews));
    } catch {
      // Ignore storage quota errors
    }
  }, [userReviews]);

  // Compute live combined rating & review count per store
  const storeRatings = useMemo(() => {
    const map: Record<string, { avg: number; count: number }> = {};
    for (const store of INITIAL_STORES) {
      const added = userReviews[store.id] || [];
      const baseSum = store.baseRating * store.baseReviewCount;
      const addedSum = added.reduce((acc, r) => acc + r.rating, 0);
      const totalCount = store.baseReviewCount + added.length;
      const avg = totalCount > 0 ? (baseSum + addedSum) / totalCount : store.baseRating;
      map[store.id] = {
        avg: Math.min(5, Math.round(avg * 10) / 10),
        count: totalCount,
      };
    }
    return map;
  }, [userReviews]);

  const handleAddReview = (storeId: string, rating: number, author: string, comment: string) => {
    const now = new Date();
    const months = [
      'yanvar',
      'fevral',
      'mart',
      'aprel',
      'may',
      'iyun',
      'iyul',
      'avqust',
      'sentyabr',
      'oktyabr',
      'noyabr',
      'dekabr',
    ];
    const dateStr = `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
    const newReview: StoreReview = {
      id: `user-${Date.now()}`,
      author,
      rating,
      comment,
      date: dateStr,
    };
    setUserReviews((prev) => ({
      ...prev,
      [storeId]: [newReview, ...(prev[storeId] || [])],
    }));
  };

  // Navigation helpers
  const handleOpenStore = (storeId: string) => {
    setSelectedStoreId(storeId);
    setActiveView('store-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateToStoreOnMap = (storeId: string) => {
    setMapTargetStoreId(storeId);
    setActiveView('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTopNavigate = (view: ActiveView) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered & sorted stores for homepage
  const filteredStores = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = INITIAL_STORES.filter((store) => {
      if (activeCategory !== 'all' && store.category !== activeCategory) return false;
      if (korpusFilter !== 'all' && store.korpus !== korpusFilter) return false;
      const rating = storeRatings[store.id]?.avg || store.baseRating;
      if (rating < minRatingFilter) return false;

      if (!q) return true;
      return (
        store.name.toLowerCase().includes(q) ||
        store.categoryLabel.toLowerCase().includes(q) ||
        store.tagline.toLowerCase().includes(q) ||
        store.korpus.toLowerCase().includes(q) ||
        store.magazaNo.toLowerCase().includes(q) ||
        `sıra ${store.sira}`.includes(q) ||
        store.products.some(
          (p) => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
        )
      );
    });

    const getMinPrice = (s: Store) => Math.min(...s.products.map((p) => p.price));

    list.sort((a, b) => {
      if (sortOption === 'rating-desc') {
        const ra = storeRatings[a.id]?.avg ?? a.baseRating;
        const rb = storeRatings[b.id]?.avg ?? b.baseRating;
        if (rb !== ra) return rb - ra;
        return (storeRatings[b.id]?.count ?? 0) - (storeRatings[a.id]?.count ?? 0);
      }
      if (sortOption === 'price-asc') {
        return getMinPrice(a) - getMinPrice(b);
      }
      if (sortOption === 'price-desc') {
        return getMinPrice(b) - getMinPrice(a);
      }
      if (sortOption === 'category-asc') {
        return a.categoryLabel.localeCompare(b.categoryLabel, 'az');
      }
      return a.sira - b.sira;
    });

    return list;
  }, [searchQuery, activeCategory, korpusFilter, minRatingFilter, sortOption, storeRatings]);

  const activeStoreDetail = useMemo(
    () => INITIAL_STORES.find((s) => s.id === selectedStoreId) || null,
    [selectedStoreId]
  );

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeCategory !== 'all' ||
    korpusFilter !== 'all' ||
    minRatingFilter > 0;

  const resetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setKorpusFilter('all');
    setMinRatingFilter(0);
    setSortOption('rating-desc');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0B1A2A]">
      {/* Brendbook: Ağ fonlu rəsmi üst menyu */}
      <Header activeView={activeView} onNavigate={handleTopNavigate} />

      <main className="flex-1">
        {/* 1. ANA SƏHİFƏ: MAĞAZALAR KATALOQU (Təsadüfi mallar deyil, strukturlaşdırılmış mağazalar) */}
        {activeView === 'stores' && (
          <>
            {/* Brendbook Qradientli Axtarış və Naviqasiya Hero Bölməsi */}
            <section
              className="relative overflow-hidden text-white"
              style={{ background: 'linear-gradient(135deg, #00469A 0%, #00AEEF 100%)' }}
            >
              <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10 sm:py-14">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8">
                    <p className="text-xs sm:text-sm font-semibold text-white/85 tracking-wide mb-2">
                      Sədərək Ticarət Mərkəzi · Rəsmi Mağaza Kataloqu və Daxili Naviqasiya
                    </p>
                    <h1 className="font-heading text-3xl sm:text-[42px] font-extrabold leading-[1.15] tracking-tight [text-wrap:balance]">
                      Axtardığınız mağazanı və sıranı saniyələr içində tapın
                    </h1>
                    <p className="text-sm sm:text-base text-white/90 mt-3 max-w-2xl leading-relaxed">
                      Mağaza adı, məhsul növü (oyuncaqlar, məişət əşyaları, xalça, geyim, elektronika)
                      və ya sıra nömrəsi üzrə axtarın — canlı xəritə sizi birbaşa mağazanın qapısına
                      qədər yönləndirsin.
                    </p>

                    {/* Əsas Axtarış Paneli */}
                    <div className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-2xl">
                      <div className="relative flex-1">
                        <Search className="w-5 h-5 text-[#5A6B7C] absolute left-4 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Mağaza adı, kateqoriya (məs: oyuncaqlar, məişət) və ya sıra axtar..."
                          aria-label="Mağaza və ya kateqoriya axtarışı"
                          className="w-full pl-11 pr-10 py-3.5 text-sm sm:text-[15px] bg-white text-[#0B1A2A] placeholder:text-[#5A6B7C] rounded-[10px] shadow-sm focus:outline-none focus:ring-2 focus:ring-[#F7A614]"
                        />
                        {searchQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchQuery('')}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A6B7C] hover:text-[#0B1A2A] p-1 cursor-pointer"
                            aria-label="Axtarışı təmizlə"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleTopNavigate('map')}
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors shadow-sm whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Compass className="w-4 h-4" />
                        <span>İnteraktiv Xəritə</span>
                      </button>
                    </div>

                    {/* Sürətli axtarış nümunələri */}
                    <div className="mt-3.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-white/85">
                      <span>Populyar axtarışlar:</span>
                      {['Oyuncaqlar', 'Məişət əşyaları', 'Xalça', 'Elektronika', 'Parfüm', 'Sıra 3'].map(
                        (term) => (
                          <button
                            key={term}
                            type="button"
                            onClick={() => setSearchQuery(term)}
                            className="underline underline-offset-4 decoration-white/50 hover:text-white hover:decoration-white transition-colors cursor-pointer"
                          >
                            {term}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {/* Sağ tərəfdə qısa istiqamət özəti */}
                  <div className="lg:col-span-4 bg-white/12 backdrop-blur-sm border border-white/20 rounded-[12px] p-5 space-y-3.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/85">Aktiv korpuslar</span>
                      <span className="font-heading font-bold tabular-nums">Korpus A – D</span>
                    </div>
                    <div className="h-px bg-white/15" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/85">Xəritələnmiş sıralar</span>
                      <span className="font-heading font-bold tabular-nums">Sıra 1 – Sıra 6</span>
                    </div>
                    <div className="h-px bg-white/15" />
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-white/85">Canlı GPS naviqasiya</span>
                      <span className="font-heading font-bold text-[#86EFAC]">Aktivdir</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleTopNavigate('map')}
                      className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[8px] transition-colors cursor-pointer"
                    >
                      <MapPin className="w-4 h-4 text-white" />
                      <span>Hansı dükanın qabağındayam?</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Kateqoriyalar, Filtrlər və Mağazalar Siyahısı */}
            <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
              {/* Kateqoriya Seçimi (Funksional tab-düymələr) */}
              <div className="mb-6">
                <div className="flex items-center justify-between gap-4 mb-3">
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0B1A2A]">
                    Mağaza kateqoriyaları
                  </h2>
                  <span className="text-xs text-[#5A6B7C] hidden sm:inline">
                    Kateqoriya seçərək uyğun korpus və mağazaları süzün
                  </span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-1.5">
                  {CATEGORIES.map((cat) => {
                    const isActive = activeCategory === cat.id;
                    const count =
                      cat.id === 'all'
                        ? INITIAL_STORES.length
                        : INITIAL_STORES.filter((s) => s.category === cat.id).length;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setActiveCategory(cat.id)}
                        className={`px-4 py-2.5 text-sm font-semibold rounded-[10px] border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-[#00469A] text-white border-[#00469A]'
                            : 'bg-white text-[#0B1A2A] border-[#0B1A2A]/12 hover:border-[#00AEEF] hover:text-[#00469A]'
                        }`}
                      >
                        <span>{cat.shortLabel}</span>
                        <span
                          className={`ml-1.5 text-xs tabular-nums ${
                            isActive ? 'text-white/80' : 'text-[#5A6B7C]'
                          }`}
                        >
                          ({count})
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Filtr və Sıralama Zolağı (Qiymət, Kateqoriya, Reytinq, Korpus) */}
              <div className="sadarak-card p-4 bg-white mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B7C]">
                    <SlidersHorizontal className="w-4 h-4 text-[#00AEEF]" />
                    <span>Filtrlər:</span>
                  </span>

                  <select
                    aria-label="Korpus üzrə filtr"
                    value={korpusFilter}
                    onChange={(e) => setKorpusFilter(e.target.value)}
                    className="px-3 py-2 text-xs sm:text-sm font-medium bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[8px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
                  >
                    <option value="all">Bütün korpuslar</option>
                    <option value="Korpus A">Korpus A (Sıra 1–2)</option>
                    <option value="Korpus B">Korpus B (Sıra 3)</option>
                    <option value="Korpus C">Korpus C (Sıra 4–5)</option>
                    <option value="Korpus D">Korpus D (Sıra 6)</option>
                  </select>

                  <select
                    aria-label="Minimum reytinq"
                    value={minRatingFilter}
                    onChange={(e) => setMinRatingFilter(Number(e.target.value))}
                    className="px-3 py-2 text-xs sm:text-sm font-medium bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[8px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
                  >
                    <option value={0}>Bütün reytinqlər</option>
                    <option value={4.8}>4.8+ ulduz</option>
                    <option value={4.6}>4.6+ ulduz</option>
                  </select>

                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={resetAllFilters}
                      className="text-xs font-semibold text-[#E83E1C] hover:underline cursor-pointer"
                    >
                      Filtrləri təmizlə
                    </button>
                  )}
                </div>

                {/* Sıralama (Reytinq, Qiymət, Kateqoriya, Sıra) */}
                <div className="flex items-center justify-between sm:justify-end gap-3">
                  <span className="text-xs text-[#5A6B7C] tabular-nums whitespace-nowrap">
                    {filteredStores.length} mağaza göstərilir
                  </span>

                  <div className="flex items-center gap-2">
                    <label htmlFor="store-sort" className="text-xs font-medium text-[#5A6B7C] hidden sm:inline">
                      Sırala:
                    </label>
                    <select
                      id="store-sort"
                      value={sortOption}
                      onChange={(e) => setSortOption(e.target.value as SortOption)}
                      className="px-3 py-2 text-xs sm:text-sm font-semibold bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[8px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
                    >
                      <option value="rating-desc">Reytinqə görə (Ən yüksək)</option>
                      <option value="price-asc">Qiymətə görə (Ucuzdan bahaya)</option>
                      <option value="price-desc">Qiymətə görə (Bahadan ucuza)</option>
                      <option value="category-asc">Kateqoriyaya görə (A – Z)</option>
                      <option value="sira-asc">Sıra nömrəsinə görə (1 – 6)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Mağazalar Şəbəkəsi (3 sütun Desktop, 2 sütun Tablet) */}
              {filteredStores.length === 0 ? (
                <div className="sadarak-card p-12 text-center bg-white">
                  <p className="font-heading text-lg font-bold text-[#0B1A2A]">
                    Axtarışınıza uyğun mağaza tapılmadı
                  </p>
                  <p className="text-sm text-[#5A6B7C] mt-1.5 max-w-md mx-auto">
                    Başqa kateqoriya seçin, axtarış sözünü dəyişin və ya bütün mağazaları görmək üçün
                    filtrləri sıfırlayın.
                  </p>
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="mt-5 px-5 py-2.5 text-sm font-semibold text-white bg-[#00469A] hover:bg-[#003373] rounded-[10px] cursor-pointer"
                  >
                    Bütün mağazaları göstər
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredStores.map((store) => (
                    <StoreCard
                      key={store.id}
                      store={store}
                      rating={
                        storeRatings[store.id] || {
                          avg: store.baseRating,
                          count: store.baseReviewCount,
                        }
                      }
                      onOpenStore={handleOpenStore}
                      onNavigateToStore={handleNavigateToStoreOnMap}
                    />
                  ))}
                </div>
              )}

              {/* Alt İnteraktiv Xəritə Çağıırş Zolağı (1 fokuslu bölmə) */}
              <div className="mt-12 sadarak-card p-6 sm:p-8 bg-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="max-w-2xl">
                  <span className="text-xs font-bold text-[#00AEEF] tracking-wider">
                    SƏDƏRƏKDƏ İTMƏDƏN ALIŞ-VERİŞ
                  </span>
                  <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0B1A2A] mt-1">
                    Canlı xəritə ilə hansı mağazanın qarşısında olduğunuzu anında görün
                  </h2>
                  <p className="text-sm text-[#5A6B7C] mt-1.5 leading-relaxed">
                    Xəritə bölməsində GPS mövqeyinizi aktivləşdirin və ya olduğunuz sıranı seçin —
                    sistem Google Maps üslubunda ox trayektoriyası ilə sizi istədiyiniz mağazaya qədər
                    aparacaq.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleTopNavigate('map')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors shrink-0 cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-4 h-4" />
                  <span>Xəritəyə keçid et</span>
                </button>
              </div>
            </section>
          </>
        )}

        {/* 2. İNTERAKTİV SƏDƏRƏK XƏRİTƏSİ VƏ CANLI NAVİQASİYA */}
        {activeView === 'map' && (
          <SadarakMap
            stores={INITIAL_STORES}
            storeRatings={storeRatings}
            targetStoreId={mapTargetStoreId}
            onSelectTargetStore={setMapTargetStoreId}
            onOpenStorePage={handleOpenStore}
          />
        )}

        {/* 3. MƏHSULLAR KATALOQU */}
        {activeView === 'products' && (
          <ProductsDirectoryView
            stores={INITIAL_STORES}
            storeRatings={storeRatings}
            onSelectProduct={(product, store) => setActiveProductModal({ product, store })}
            onNavigateToStore={handleNavigateToStoreOnMap}
          />
        )}

        {/* 4. ZİYARƏTÇİ BƏLƏDÇİSİ */}
        {activeView === 'guide' && (
          <GuideSection
            stores={INITIAL_STORES}
            onOpenMapForStore={handleNavigateToStoreOnMap}
            onOpenMap={() => handleTopNavigate('map')}
          />
        )}

        {/* 5. MAĞAZANIN ÖZ SƏHİFƏSİ (İnteryer şəkilləri, Mağazaya get, Məhsullar, 5-ulduz reytinq) */}
        {activeView === 'store-detail' && activeStoreDetail && (
          <StoreDetailView
            store={activeStoreDetail}
            rating={
              storeRatings[activeStoreDetail.id] || {
                avg: activeStoreDetail.baseRating,
                count: activeStoreDetail.baseReviewCount,
              }
            }
            reviews={[
              ...(userReviews[activeStoreDetail.id] || []),
              ...activeStoreDetail.initialReviews,
            ]}
            onBack={() => handleTopNavigate('stores')}
            onNavigateToStore={handleNavigateToStoreOnMap}
            onSelectProduct={(product) =>
              setActiveProductModal({ product, store: activeStoreDetail })
            }
            onAddReview={handleAddReview}
          />
        )}
      </main>

      {/* Brendbook: Dərin Göy (#00469A) Footer */}
      <footer className="bg-[#00469A] text-white mt-14">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-10">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/15">
            <div className="md:col-span-5">
              <div className="inline-block bg-white px-3.5 py-2 rounded-[10px]">
                <SadarakLogo compact />
              </div>
              <p className="text-sm text-white/80 mt-4 leading-relaxed max-w-sm">
                Azərbaycanın ən böyük ticarət mərkəzi üçün vahid mağaza kataloqu, məhsul qiymətləri
                və canlı daxili xəritə bələdçisi.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="font-heading font-bold text-white mb-3">Bölmələr</p>
              <button
                type="button"
                onClick={() => handleTopNavigate('stores')}
                className="block text-white/80 hover:text-white cursor-pointer"
              >
                Bütün Mağazalar
              </button>
              <button
                type="button"
                onClick={() => handleTopNavigate('map')}
                className="block text-white/80 hover:text-white cursor-pointer"
              >
                İnteraktiv Xəritə
              </button>
              <button
                type="button"
                onClick={() => handleTopNavigate('products')}
                className="block text-white/80 hover:text-white cursor-pointer"
              >
                Məhsullar və Qiymətlər
              </button>
              <button
                type="button"
                onClick={() => handleTopNavigate('guide')}
                className="block text-white/80 hover:text-white cursor-pointer"
              >
                Korpuslar və Bələdçi
              </button>
            </div>

            <div className="md:col-span-4 space-y-2 text-sm text-white/85">
              <p className="font-heading font-bold text-white mb-3">Ünvan və İş Rejimi</p>
              <p>Bakı şəhəri, Qaradağ rayonu, Lökbatan qəsəbəsi</p>
              <p>Hər gün: 08:00 – 19:30</p>
              <p className="tabular-nums">Məlumat Mərkəzi: +994 12 445 00 10</p>
              <div className="pt-1 flex items-center gap-1.5 text-xs text-[#F7A614]">
                <Star className="w-3.5 h-3.5 fill-[#F7A614]" />
                <span>Müştəri qiymətləndirmələri canlı yenilənir</span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/70">
            <p>© 2026 Sədərək Ticarət Mərkəzi. Bütün hüquqlar qorunur.</p>
            <p>Korpus A – D · Sıra 1 – Sıra 6</p>
          </div>
        </div>
      </footer>

      {/* Məhsul Detal Modalı (Qiymət, Mağaza №, Sıra, Lokasiya və Əlaqə Vasitələri) */}
      {activeProductModal && (
        <ProductDetailModal
          product={activeProductModal.product}
          store={activeProductModal.store}
          storeRating={
            storeRatings[activeProductModal.store.id] || {
              avg: activeProductModal.store.baseRating,
              count: activeProductModal.store.baseReviewCount,
            }
          }
          onClose={() => setActiveProductModal(null)}
          onNavigateToStore={handleNavigateToStoreOnMap}
          onOpenStorePage={handleOpenStore}
        />
      )}
    </div>
  );
}
