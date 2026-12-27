import React, { useMemo, useState } from 'react';
import { MapPin, Navigation, Search, ShoppingBag, SlidersHorizontal, Star } from 'lucide-react';
import { CATEGORIES } from '../data/stores';
import { CategoryId, Product, Store } from '../types';

interface ProductsDirectoryViewProps {
  stores: Store[];
  storeRatings: Record<string, { avg: number; count: number }>;
  onSelectProduct: (product: Product, store: Store) => void;
  onNavigateToStore: (storeId: string) => void;
}

export const ProductsDirectoryView: React.FC<ProductsDirectoryViewProps> = ({
  stores,
  storeRatings,
  onSelectProduct,
  onNavigateToStore,
}) => {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<CategoryId>('all');
  const [sortBy, setSortBy] = useState<'rating-desc' | 'price-asc' | 'price-desc' | 'category-asc'>('price-asc');

  const allItems = useMemo(() => {
    const items: Array<{ product: Product; store: Store; rating: { avg: number; count: number } }> = [];
    for (const store of stores) {
      const rating = storeRatings[store.id] || { avg: store.baseRating, count: store.baseReviewCount };
      for (const product of store.products) {
        items.push({ product, store, rating });
      }
    }
    return items;
  }, [stores, storeRatings]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = allItems.filter(({ product, store }) => {
      if (category !== 'all' && product.category !== category) return false;
      if (!q) return true;
      return (
        product.name.toLowerCase().includes(q) ||
        product.description.toLowerCase().includes(q) ||
        store.name.toLowerCase().includes(q) ||
        store.categoryLabel.toLowerCase().includes(q) ||
        store.magazaNo.toLowerCase().includes(q)
      );
    });

    list.sort((a, b) => {
      if (sortBy === 'price-asc') return a.product.price - b.product.price;
      if (sortBy === 'price-desc') return b.product.price - a.product.price;
      if (sortBy === 'rating-desc') return b.rating.avg - a.rating.avg;
      return a.store.categoryLabel.localeCompare(b.store.categoryLabel, 'az');
    });

    return list;
  }, [allItems, search, category, sortBy]);

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8">
      <div className="mb-6">
        <p className="text-xs font-semibold tracking-wider text-[#00AEEF] mb-1">
          MAĞAZALAR ÜZRƏ MƏHSUL KATALOQU
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1A2A] [text-wrap:balance]">
          Məhsullar və Qiymətlər
        </h1>
        <p className="text-sm text-[#5A6B7C] mt-1">
          İstənilən məhsula klikləyərək dəqiq qiymətini, satıldığı mağazanın nömrəsini, sırasını,
          lokasiyasını və əlaqə vasitələrini görün.
        </p>
      </div>

      {/* Axtarış, Kateqoriya və Sıralama paneli */}
      <div className="sadarak-card p-4 sm:p-5 bg-white mb-6 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5A6B7C] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Məhsul adı, brend və ya mağaza axtar (məs: qazan, xalça, samokat)..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[10px] text-[#0B1A2A] placeholder:text-[#5A6B7C] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <SlidersHorizontal className="w-4 h-4 text-[#5A6B7C]" />
            <select
              aria-label="Məhsulları sırala"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'rating-desc' | 'price-asc' | 'price-desc' | 'category-asc')
              }
              className="px-3.5 py-2.5 text-sm font-medium bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[10px] text-[#0B1A2A] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
            >
              <option value="price-asc">Qiymət: Ucuzdan bahaya</option>
              <option value="price-desc">Qiymət: Bahadan ucuza</option>
              <option value="rating-desc">Mağaza reytinqi: Ən yüksək</option>
              <option value="category-asc">Kateqoriya: A – Z</option>
            </select>
          </div>
        </div>

        {/* Kateqoriya filter düymələri */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-[8px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat.id
                  ? 'bg-[#00469A] text-white'
                  : 'bg-[#F8FAFC] text-[#5A6B7C] hover:text-[#0B1A2A] hover:bg-[#EFF6FF]'
              }`}
            >
              {cat.shortLabel}
            </button>
          ))}
        </div>
      </div>

      {/* Nəticə sayı */}
      <p className="text-xs font-medium text-[#5A6B7C] mb-4 tabular-nums">
        Cəmi {filteredItems.length} məhsul tapıldı
      </p>

      {filteredItems.length === 0 ? (
        <div className="sadarak-card p-10 text-center bg-white">
          <p className="font-heading font-bold text-[#0B1A2A]">Uyğun məhsul tapılmadı</p>
          <p className="text-sm text-[#5A6B7C] mt-1">
            Axtarış sözünü dəyişin və ya bütün kateqoriyaları seçin.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setCategory('all');
            }}
            className="mt-4 px-4 py-2 text-sm font-semibold text-white bg-[#00469A] rounded-[8px] cursor-pointer"
          >
            Filtrləri sıfırla
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredItems.map(({ product, store, rating }) => (
            <article
              key={product.id}
              className="sadarak-card sadarak-card-hover p-5 flex flex-col justify-between bg-white"
            >
              <div>
                {/* Mağaza ünvanı və reytinqi */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#5A6B7C] mb-3">
                  <span className="truncate font-semibold text-[#00469A]">
                    {store.korpus} · Sıra {store.sira} · {store.magazaNo}
                  </span>
                  <span className="inline-flex items-center gap-1 font-semibold text-[#0B1A2A] shrink-0 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F7A614] text-[#F7A614]" />
                    <span>{rating.avg.toFixed(1)}</span>
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectProduct(product, store)}
                  className="text-left w-full group cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div
                      className="w-11 h-11 rounded-[10px] flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${product.accentTint}14`, color: product.accentTint }}
                    >
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h2 className="font-heading text-[16px] font-bold text-[#0B1A2A] group-hover:text-[#00469A] transition-colors leading-snug">
                        {product.name}
                      </h2>
                      <p className="text-xs text-[#5A6B7C] mt-1 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#00AEEF] shrink-0" />
                        <span className="truncate">{store.name}</span>
                      </p>
                    </div>
                  </div>
                </button>

                <p className="text-xs text-[#5A6B7C] mt-3 line-clamp-2 leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div className="mt-4 pt-3.5 border-t border-[#0B1A2A]/8">
                <div className="flex items-baseline justify-between gap-2 mb-3">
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
                  <span className="text-xs text-[#5A6B7C]">{product.unit}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product, store)}
                    className="px-3 py-2 text-xs font-semibold text-[#00469A] border border-[#00AEEF] hover:bg-[#F0F9FF] rounded-[8px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Ətraflı & Əlaqə
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateToStore(store.id)}
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[8px] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Yol göstər</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
