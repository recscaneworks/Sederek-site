import React from 'react';
import { Bus, Car, Clock, Compass, MapPin, Navigation, PhoneCall } from 'lucide-react';
import { ENTRANCE_GATES, KORPUS_ZONES } from '../data/mapGraph';
import { Store } from '../types';

interface GuideSectionProps {
  stores: Store[];
  onOpenMapForStore: (storeId: string) => void;
  onOpenMap: () => void;
}

export const GuideSection: React.FC<GuideSectionProps> = ({
  stores,
  onOpenMapForStore,
  onOpenMap,
}) => {
  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#00AEEF] mb-1">
            SƏDƏRƏK ZİYARƏTÇİ BƏLƏDÇİSİ
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1A2A] [text-wrap:balance]">
            Korpuslar, Sıralar və Giriş Bələdçisi
          </h1>
          <p className="text-sm text-[#5A6B7C] mt-1.5 max-w-2xl">
            Sədərək Ticarət Mərkəzində vaxt itirmədən istədiyiniz korpusu, sıranı və ən yaxın giriş
            qapısını əvvəlcədən müəyyən edin.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMap}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors cursor-pointer shrink-0 whitespace-nowrap"
        >
          <Compass className="w-4 h-4" />
          <span>İnteraktiv Xəritəni Aç</span>
        </button>
      </div>

      {/* 4 Korpus üzrə istiqamət kartları */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
        {KORPUS_ZONES.map((zone) => {
          const zoneStores = stores.filter((s) => s.korpus === zone.id);
          const firstStore = zoneStores[0];
          return (
            <div key={zone.id} className="sadarak-card p-6 bg-white flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-3 mb-2">
                  <span className="text-xs font-bold tracking-wide" style={{ color: zone.accent }}>
                    {zone.siralar}
                  </span>
                  <span className="text-xs text-[#5A6B7C] tabular-nums">
                    {zoneStores.length} aparıcı mağaza
                  </span>
                </div>
                <h2 className="font-heading text-xl font-bold text-[#0B1A2A]">{zone.title}</h2>
                <p className="text-sm text-[#5A6B7C] mt-1">{zone.subtitle}</p>

                <div className="mt-4 pt-4 border-t border-[#0B1A2A]/8 space-y-2">
                  {zoneStores.map((st) => (
                    <div key={st.id} className="flex items-center justify-between gap-2 text-sm">
                      <span className="text-[#0B1A2A] font-medium truncate">
                        {st.name}{' '}
                        <span className="text-xs text-[#5A6B7C]">
                          (Sıra {st.sira}, {st.magazaNo})
                        </span>
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenMapForStore(st.id)}
                        className="text-xs font-semibold text-[#15803D] hover:text-[#16A34A] shrink-0 cursor-pointer"
                      >
                        Yol göstər →
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {firstStore && (
                <div className="mt-5 pt-4 border-t border-[#0B1A2A]/8">
                  <button
                    type="button"
                    onClick={() => onOpenMapForStore(firstStore.id)}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#15803D] hover:text-[#16A34A] cursor-pointer"
                  >
                    <Navigation className="w-4 h-4 text-[#16A34A]" />
                    <span>{zone.title} korpusuna xəritədə marşrut qur</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Girişlər və Praktiki Məlumatlar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 sadarak-card p-6 bg-white">
          <h2 className="font-heading text-lg font-bold text-[#0B1A2A] mb-4">
            Əsas Giriş Qapıları
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {ENTRANCE_GATES.map((gate) => (
              <div
                key={gate.id}
                className="p-4 rounded-[10px] bg-[#F8FAFC] border border-[#0B1A2A]/8"
              >
                <div className="flex items-center gap-2 text-[#00469A] font-semibold text-sm">
                  <MapPin className="w-4 h-4 text-[#00AEEF]" />
                  <span>{gate.name}</span>
                </div>
                <p className="text-xs text-[#5A6B7C] mt-1">{gate.subtitle}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 sadarak-card p-6 bg-white space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#0B1A2A]">
            Ziyarətçilər üçün məlumat
          </h2>

          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-[#00469A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0B1A2A]">İş rejimi</p>
              <p className="text-xs text-[#5A6B7C]">Hər gün 08:00 – 19:30 (istirahətsiz)</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Bus className="w-5 h-5 text-[#00AEEF] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0B1A2A]">İctimai nəqliyyat</p>
              <p className="text-xs text-[#5A6B7C]">
                125, 140 və 206 saylı marşrut avtobusları birbaşa Qərb Girişi dayanacağına çatır.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Car className="w-5 h-5 text-[#00469A] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0B1A2A]">Avtodayanacaq</p>
              <p className="text-xs text-[#5A6B7C]">
                Şimal və Şərq girişlərində 3 500 avtomobillik geniş dayanacaq sahəsi mövcuddur.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <PhoneCall className="w-5 h-5 text-[#E83E1C] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[#0B1A2A]">Məlumat Mərkəzi</p>
              <p className="text-xs text-[#5A6B7C] tabular-nums">+994 12 445 00 10 (Lökbatan, Bakı)</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
