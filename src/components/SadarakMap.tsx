import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  CornerUpLeft,
  CornerUpRight,
  Crosshair,
  Footprints,
  LocateFixed,
  MapPin,
  Navigation,
  Play,
  RotateCcw,
  Search,
  Square,
  Star,
  Store as StoreIcon,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  computeRoute,
  ENTRANCE_GATES,
  findNearestStore,
  gpsToMapPoint,
  KORPUS_ZONES,
  MAP_EDGES,
  MAP_HEIGHT,
  MAP_NODES,
  MAP_WIDTH,
} from '../data/mapGraph';
import { ComputedRoute, MapPoint, Store } from '../types';

interface SadarakMapProps {
  stores: Store[];
  storeRatings: Record<string, { avg: number; count: number }>;
  targetStoreId: string | null;
  onSelectTargetStore: (storeId: string | null) => void;
  onOpenStorePage: (storeId: string) => void;
}

export const SadarakMap: React.FC<SadarakMapProps> = ({
  stores,
  storeRatings,
  targetStoreId,
  onSelectTargetStore,
  onOpenStorePage,
}) => {
  // User's live position on the indoor map (default: Əsas Giriş meydançası)
  const [userPos, setUserPos] = useState<MapPoint>({ x: 465, y: 84 });
  const [locationSource, setLocationSource] = useState<'default' | 'gps' | 'manual' | 'walking'>('default');
  const [gpsMessage, setGpsMessage] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);

  // Interactive zoom & Korpus filter
  const [zoom, setZoom] = useState<number>(1);
  const [activeKorpusFilter, setActiveKorpusFilter] = useState<string>('all');
  const [mapSearch, setMapSearch] = useState('');

  // Live walking simulation along route
  const [isSimulatingWalk, setIsSimulatingWalk] = useState(false);
  const simFrameRef = useRef<number | null>(null);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const targetStore = useMemo(
    () => stores.find((s) => s.id === targetStoreId) || null,
    [stores, targetStoreId]
  );

  // Continuously compute which store the user is currently standing in front of
  const nearestStoreInfo = useMemo(() => findNearestStore(userPos, stores), [userPos, stores]);

  // Compute Google Maps-style shortest route along corridors whenever userPos or targetStore changes
  const activeRoute: ComputedRoute | null = useMemo(() => {
    if (!targetStore) return null;
    return computeRoute(userPos, targetStore);
  }, [userPos, targetStore]);

  // Filtered stores for the quick search list inside the map sidebar
  const matchingStores = useMemo(() => {
    const q = mapSearch.trim().toLowerCase();
    if (!q) return stores;
    return stores.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.categoryLabel.toLowerCase().includes(q) ||
        s.magazaNo.toLowerCase().includes(q) ||
        `sıra ${s.sira}`.includes(q) ||
        s.korpus.toLowerCase().includes(q) ||
        s.products.some((p) => p.name.toLowerCase().includes(q))
    );
  }, [stores, mapSearch]);

  // Stop simulation on unmount or target change
  useEffect(() => {
    return () => {
      if (simFrameRef.current) cancelAnimationFrame(simFrameRef.current);
    };
  }, []);

  useEffect(() => {
    if (isSimulatingWalk) {
      setIsSimulatingWalk(false);
      if (simFrameRef.current) cancelAnimationFrame(simFrameRef.current);
    }
  }, [targetStoreId]);

  const handleRequestGps = () => {
    if (!('geolocation' in navigator)) {
      setGpsMessage('Brauzeriniz GPS dəstəkləmir. Xəritədə istənilən dəhlizə klikləyərək mövqeyinizi seçin.');
      return;
    }
    setIsLocating(true);
    setGpsMessage(null);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setIsLocating(false);
        const { latitude, longitude } = position.coords;
        const mapped = gpsToMapPoint(latitude, longitude);
        if (mapped.isInsideSadarak) {
          setUserPos(mapped.point);
          setLocationSource('gps');
          setGpsMessage('Canlı GPS mövqeyiniz Sədərək xəritəsində müəyyən edildi.');
        } else {
          // Place user at Əsas Giriş so they can immediately test navigation even from home/office
          setUserPos({ x: 465, y: 84 });
          setLocationSource('default');
          setGpsMessage(
            'Hazırda Sədərək ərazisindən kənardasınız. Mövqeyiniz «Əsas Giriş» olaraq təyin edildi — xəritədə istənilən nöqtəyə klikləyərək yerinizi dəyişə bilərsiniz.'
          );
        }
      },
      () => {
        setIsLocating(false);
        setGpsMessage(
          'Məkan icazəsi verilmədi. Mövqeyinizi təyin etmək üçün aşağıdakı girişlərdən birini seçin və ya xəritəyə klikləyin.'
        );
      },
      { enableHighAccuracy: true, timeout: 7000 }
    );
  };

  const handleMapClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!svgRef.current) return;
    // Ignore if clicked directly on a store booth (handled by store button)
    const target = e.target as Element;
    if (target.closest('[data-store-booth="true"]')) return;

    const rect = svgRef.current.getBoundingClientRect();
    const scaleX = MAP_WIDTH / rect.width;
    const scaleY = MAP_HEIGHT / rect.height;
    const clickX = Math.round((e.clientX - rect.left) * scaleX);
    const clickY = Math.round((e.clientY - rect.top) * scaleY);

    // Clamp to walkable map canvas
    const clampedX = Math.max(56, Math.min(954, clickX));
    const clampedY = Math.max(52, Math.min(545, clickY));

    if (isSimulatingWalk && simFrameRef.current) {
      cancelAnimationFrame(simFrameRef.current);
      setIsSimulatingWalk(false);
    }
    setUserPos({ x: clampedX, y: clampedY });
    setLocationSource('manual');
    setGpsMessage(null);
  };

  const handleStartWalkSimulation = () => {
    if (!activeRoute || activeRoute.points.length < 2) return;
    if (isSimulatingWalk) {
      if (simFrameRef.current) cancelAnimationFrame(simFrameRef.current);
      setIsSimulatingWalk(false);
      return;
    }

    const pts = activeRoute.points;
    const segLengths: number[] = [];
    let totalLen = 0;
    for (let i = 1; i < pts.length; i++) {
      const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      segLengths.push(len);
      totalLen += len;
    }
    if (totalLen < 5) return;

    setIsSimulatingWalk(true);
    setLocationSource('walking');
    const durationMs = Math.max(3200, Math.min(9000, totalLen * 11));
    const startTime = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const targetDist = progress * totalLen;
      let acc = 0;
      let currentPt = pts[pts.length - 1];

      for (let i = 0; i < segLengths.length; i++) {
        if (acc + segLengths[i] >= targetDist) {
          const localT = segLengths[i] === 0 ? 0 : (targetDist - acc) / segLengths[i];
          currentPt = {
            x: pts[i].x + (pts[i + 1].x - pts[i].x) * localT,
            y: pts[i].y + (pts[i + 1].y - pts[i].y) * localT,
          };
          break;
        }
        acc += segLengths[i];
      }

      setUserPos({ x: Math.round(currentPt.x), y: Math.round(currentPt.y) });

      if (progress < 1) {
        simFrameRef.current = requestAnimationFrame(step);
      } else {
        setIsSimulatingWalk(false);
      }
    };

    simFrameRef.current = requestAnimationFrame(step);
  };

  // Build SVG path string and directional arrow chevrons along the route trajectory
  const routeVisuals = useMemo(() => {
    if (!activeRoute || activeRoute.points.length < 2) return null;
    const pts = activeRoute.points;
    const d = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

    // Compute directional arrow markers spaced along segments (like Google Maps navigation arrows)
    const arrows: Array<{ x: number; y: number; angle: number }> = [];
    for (let i = 1; i < pts.length; i++) {
      const p1 = pts[i - 1];
      const p2 = pts[i];
      const segLen = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const angle = (Math.atan2(p2.y - p1.y, p2.x - p1.x) * 180) / Math.PI;
      const count = Math.max(1, Math.floor(segLen / 56));
      for (let k = 1; k <= count; k++) {
        const t = k / (count + 1);
        arrows.push({
          x: p1.x + (p2.x - p1.x) * t,
          y: p1.y + (p2.y - p1.y) * t,
          angle,
        });
      }
    }
    return { d, arrows, endPoint: pts[pts.length - 1] };
  }, [activeRoute]);

  const getStepIcon = (dir: string) => {
    switch (dir) {
      case 'left':
        return <CornerUpLeft className="w-4 h-4 text-[#00469A]" />;
      case 'right':
        return <CornerUpRight className="w-4 h-4 text-[#00469A]" />;
      case 'arrive':
        return <MapPin className="w-4 h-4 text-[#E83E1C]" />;
      case 'start':
        return <LocateFixed className="w-4 h-4 text-[#00AEEF]" />;
      default:
        return <ArrowRight className="w-4 h-4 text-[#00469A]" />;
    }
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
      {/* Üst Başlıq və Canlı Mövqe Paneli */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-[#00AEEF] mb-1">
            SƏDƏRƏK DAXİLİ NAVİQASİYA SİSTEMİ
          </p>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#0B1A2A] [text-wrap:balance]">
            İnteraktiv Sədərək Xəritəsi və Canlı Bələdçi
          </h1>
          <p className="text-sm text-[#5A6B7C] mt-1">
            Canlı mövqeyinizə görə qarşısında olduğunuz mağazanı görün, istənilən dükana ən qısa marşrutu qurun.
          </p>
        </div>

        {/* Canlı Məkan Düyməsi və Giriş Seçimi */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRequestGps}
            disabled={isLocating}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <Crosshair className={`w-4 h-4 ${isLocating ? 'animate-spin' : ''}`} />
            <span>{isLocating ? 'Məkan axtarılır...' : 'Canlı GPS Məkanım'}</span>
          </button>

          <select
            aria-label="Başlanğıc girişini seçin"
            onChange={(e) => {
              const gate = ENTRANCE_GATES.find((g) => g.id === e.target.value);
              if (gate) {
                const node = MAP_NODES[gate.nodeId];
                setUserPos({ x: node.x, y: node.y });
                setLocationSource('manual');
                setGpsMessage(`Başlanğıc nöqtəsi: ${gate.name} təyin edildi.`);
              }
            }}
            defaultValue=""
            className="px-3.5 py-2.5 text-sm font-medium text-[#0B1A2A] bg-white border border-[#0B1A2A]/15 rounded-[10px] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] cursor-pointer"
          >
            <option value="" disabled>
              Giriş nöqtəsi seç...
            </option>
            {ENTRANCE_GATES.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Canlı "Hal-hazırda qarşısında olduğunuz mağaza" Məlumat zolağı */}
      <div className="sadarak-card p-4 sm:p-5 mb-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="w-11 h-11 rounded-[10px] bg-[#ECFDF5] text-[#15803D] flex items-center justify-center shrink-0">
            <LocateFixed className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5A6B7C]">
              <span className="font-semibold text-[#15803D]">Canlı Mövqeyiniz</span>
              <span aria-hidden="true">·</span>
              <span>
                {locationSource === 'gps'
                  ? 'GPS aktiv'
                  : locationSource === 'walking'
                  ? 'Hərəkət izlənir'
                  : locationSource === 'manual'
                  ? 'Xəritədə seçilmiş nöqtə'
                  : 'Əsas Giriş (Şimal)'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#0B1A2A]">
                Məsafə: ~{nearestStoreInfo.meters} metr
              </span>
            </div>
            <p className="text-[15px] sm:text-base font-semibold text-[#0B1A2A] mt-0.5">
              Hal-hazırda{' '}
              <button
                type="button"
                onClick={() => onOpenStorePage(nearestStoreInfo.store.id)}
                className="text-[#00469A] underline decoration-[#00AEEF]/60 underline-offset-4 hover:text-[#003373] cursor-pointer"
              >
                «{nearestStoreInfo.store.name}» ({nearestStoreInfo.store.magazaNo})
              </button>{' '}
              mağazasının qarşısındasınız
            </p>
            <p className="text-xs text-[#5A6B7C] mt-0.5">
              {nearestStoreInfo.store.korpus} · Sıra {nearestStoreInfo.store.sira} ·{' '}
              {nearestStoreInfo.store.categoryLabel}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => onOpenStorePage(nearestStoreInfo.store.id)}
            className="px-3.5 py-2 text-xs font-semibold text-[#00469A] border border-[#00AEEF] rounded-[8px] hover:bg-[#F0F9FF] transition-colors cursor-pointer whitespace-nowrap"
          >
            Bu mağazaya bax
          </button>
          <span className="hidden xl:inline text-xs text-[#5A6B7C]">
            Xəritədə istənilən dəhlizə klikləyib yerinizi dəyişə bilərsiniz
          </span>
        </div>
      </div>

      {gpsMessage && (
        <div className="mb-5 px-4 py-3 rounded-[10px] bg-[#F0F9FF] border border-[#00AEEF]/30 text-sm text-[#0B1A2A] flex items-center justify-between gap-3">
          <span>{gpsMessage}</span>
          <button
            type="button"
            onClick={() => setGpsMessage(null)}
            className="text-xs font-semibold text-[#00469A] hover:underline shrink-0 cursor-pointer"
          >
            Bağla
          </button>
        </div>
      )}

      {/* Əsas Split Görünüş: Sol = İnteraktiv Xəritə, Sağ = Marşrut və Bələdçi Paneli */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* SOL: İnteraktiv Sədərək Memarlıq Xəritəsi */}
        <div className="lg:col-span-8 sadarak-card overflow-hidden">
          {/* Xəritə Toolbar: Korpus filtrləri + Zoom düymələri */}
          <div className="px-4 py-3 border-b border-[#0B1A2A]/10 flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
            <div className="flex items-center gap-1 p-1 bg-white border border-[#0B1A2A]/10 rounded-[10px] overflow-x-auto max-w-full">
              {(['all', 'Korpus A', 'Korpus B', 'Korpus C', 'Korpus D'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveKorpusFilter(k)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-[7px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeKorpusFilter === k
                      ? 'bg-[#00469A] text-white'
                      : 'text-[#5A6B7C] hover:text-[#0B1A2A] hover:bg-[#F8FAFC]'
                  }`}
                >
                  {k === 'all' ? 'Bütün Korpuslar' : k}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] bg-white border border-[#0B1A2A]/10 text-[#0B1A2A] hover:bg-[#EFF6FF] cursor-pointer"
                aria-label="Xəritəni kiçilt"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold tabular-nums text-[#5A6B7C] w-11 text-center">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] bg-white border border-[#0B1A2A]/10 text-[#0B1A2A] hover:bg-[#EFF6FF] cursor-pointer"
                aria-label="Xəritəni böyüt"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom(1)}
                className="w-8 h-8 inline-flex items-center justify-center rounded-[8px] bg-white border border-[#0B1A2A]/10 text-[#5A6B7C] hover:text-[#0B1A2A] cursor-pointer"
                aria-label="Miqyası sıfırla"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* İnteraktiv SVG Xəritə Sahəsi */}
          <div className="relative overflow-auto bg-[#F1F5F9] max-h-[600px]">
            <div
              style={{
                width: `${zoom * 100}%`,
                minWidth: '680px',
                transition: 'width 180ms ease',
              }}
            >
              <svg
                ref={svgRef}
                viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
                onClick={handleMapClick}
                className="w-full h-auto block cursor-crosshair select-none"
                role="img"
                aria-label="Sədərək Ticarət Mərkəzinin interaktiv daxili xəritəsi"
              >
                <defs>
                  <pattern id="sadarakGrid" width="24" height="24" patternUnits="userSpaceOnUse">
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="#CBD5E1"
                      strokeWidth="0.45"
                      opacity="0.45"
                    />
                  </pattern>
                  <filter id="boothShadow" x="-10%" y="-10%" width="120%" height="120%">
                    <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#0B1A2A" floodOpacity="0.08" />
                  </filter>
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="1" stdDeviation="3" floodColor="#00AEEF" floodOpacity="0.45" />
                  </filter>
                </defs>

                {/* Xəritə fonu və xarici bina perimetri */}
                <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#F8FAFC" />
                <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="url(#sadarakGrid)" />

                {/* Xarici yollar / Avtodayanacaq və Dayanacaq zonaları */}
                <rect x="34" y="18" width="932" height="44" rx="8" fill="#E2E8F0" />
                <text
                  x="500"
                  y="36"
                  textAnchor="middle"
                  fill="#475569"
                  fontSize="11"
                  fontWeight="700"
                  fontFamily="Montserrat, sans-serif"
                >
                  LÖKBATAN ŞOSSESİ — ŞİMAL ƏSAS GİRİŞİ VƏ QONAQLAR ÜÇÜN DAYANACAQ
                </text>

                {/* Ticarət Mərkəzinin əsas bina konturu */}
                <rect
                  x="64"
                  y="68"
                  width="894"
                  height="456"
                  rx="16"
                  fill="#FFFFFF"
                  stroke="#00469A"
                  strokeWidth="2.5"
                />

                {/* Aşağı infrastruktur zonası: Kafe, Məlumat Masası, Bankomat */}
                <rect
                  x="110"
                  y="456"
                  width="240"
                  height="46"
                  rx="8"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                <text x="230" y="483" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">
                  Məlumat Masası · ATM · Təhlükəsizlik
                </text>

                <rect
                  x="580"
                  y="456"
                  width="320"
                  height="46"
                  rx="8"
                  fill="#F8FAFC"
                  stroke="#CBD5E1"
                  strokeWidth="1.2"
                />
                <text x="740" y="483" textAnchor="middle" fill="#475569" fontSize="11" fontWeight="600">
                  Kafe və İstirahət Zonası · WC · Yükdaşıma Məntəqəsi
                </text>

                {/* 4 Korpus Zonası */}
                {KORPUS_ZONES.map((zone) => {
                  const dimmed = activeKorpusFilter !== 'all' && activeKorpusFilter !== zone.id;
                  return (
                    <g key={zone.id} opacity={dimmed ? 0.28 : 1}>
                      <rect
                        x={zone.x}
                        y={zone.y}
                        width={zone.width}
                        height={zone.height}
                        rx="12"
                        fill={zone.tint}
                        stroke={zone.border}
                        strokeWidth="1.5"
                      />
                      <text
                        x={zone.x + zone.width / 2}
                        y={zone.y + 20}
                        textAnchor="middle"
                        fill={zone.accent}
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="Montserrat, sans-serif"
                      >
                        {zone.title} ({zone.siralar})
                      </text>
                      <text
                        x={zone.x + zone.width / 2}
                        y={zone.y + 34}
                        textAnchor="middle"
                        fill="#5A6B7C"
                        fontSize="9.5"
                        fontWeight="500"
                      >
                        {zone.subtitle}
                      </text>
                    </g>
                  );
                })}

                {/* Piyada Dəhlizləri (Walkable Corridors) */}
                <g stroke="#E2E8F0" strokeWidth="14" strokeLinecap="round">
                  {MAP_EDGES.map(([u, v], idx) => {
                    const nu = MAP_NODES[u];
                    const nv = MAP_NODES[v];
                    if (!nu || !nv) return null;
                    return <line key={idx} x1={nu.x} y1={nu.y} x2={nv.x} y2={nv.y} />;
                  })}
                </g>
                <g stroke="#CBD5E1" strokeWidth="1" strokeDasharray="4 4">
                  {MAP_EDGES.map(([u, v], idx) => {
                    const nu = MAP_NODES[u];
                    const nv = MAP_NODES[v];
                    if (!nu || !nv) return null;
                    return <line key={idx} x1={nu.x} y1={nu.y} x2={nv.x} y2={nv.y} />;
                  })}
                </g>

                {/* Dəhliz Etiketləri */}
                <text x="500" y="249" textAnchor="middle" fill="#64748B" fontSize="9.5" fontWeight="700" letterSpacing="1.6">
                  MƏRKƏZİ ENİNƏ DƏHLİZ
                </text>
                <text x="248" y="405" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                  Sıra 1 – 2
                </text>
                <text x="526" y="405" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                  Sıra 3
                </text>
                <text x="675" y="405" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                  Sıra 4 – 5
                </text>
                <text x="810" y="405" textAnchor="middle" fill="#475569" fontSize="10" fontWeight="700">
                  Sıra 6
                </text>

                {/* Giriş Qapıları (Entrances) */}
                {ENTRANCE_GATES.map((gate) => (
                  <g
                    key={gate.id}
                    className="cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      const node = MAP_NODES[gate.nodeId];
                      setUserPos({ x: node.x, y: node.y });
                      setLocationSource('manual');
                    }}
                  >
                    <rect
                      x={gate.x - 42}
                      y={gate.y - 13}
                      width="84"
                      height="26"
                      rx="6"
                      fill="#00469A"
                    />
                    <text
                      x={gate.x}
                      y={gate.y + 4}
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="9.5"
                      fontWeight="700"
                    >
                      {gate.name.split(' ')[0]} {gate.name.split(' ')[1]}
                    </text>
                  </g>
                ))}

                {/* 12 İnteraktiv Mağaza Bloku */}
                {stores.map((store) => {
                  const isTarget = store.id === targetStoreId;
                  const isNearest = store.id === nearestStoreInfo.store.id;
                  const isDimmed =
                    activeKorpusFilter !== 'all' && activeKorpusFilter !== store.korpus;
                  const boxW = 104;
                  const boxH = 56;
                  const bx = store.mapPosition.x - boxW / 2;
                  const by = store.mapPosition.y - boxH / 2;

                  return (
                    <g
                      key={store.id}
                      data-store-booth="true"
                      opacity={isDimmed ? 0.3 : 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectTargetStore(store.id);
                      }}
                      className="cursor-pointer"
                      filter="url(#boothShadow)"
                    >
                      <rect
                        x={bx}
                        y={by}
                        width={boxW}
                        height={boxH}
                        rx="8"
                        fill={isTarget ? '#00469A' : isNearest ? '#F0F9FF' : '#FFFFFF'}
                        stroke={isTarget ? '#E83E1C' : isNearest ? '#00AEEF' : '#94A3B8'}
                        strokeWidth={isTarget ? '2.5' : isNearest ? '2.2' : '1.2'}
                      />
                      {/* Mağaza nömrəsi etiketi */}
                      <text
                        x={bx + 8}
                        y={by + 16}
                        fill={isTarget ? '#F7A614' : '#00469A'}
                        fontSize="10"
                        fontWeight="800"
                        fontFamily="Montserrat, sans-serif"
                      >
                        {store.magazaNo} · Sıra {store.sira}
                      </text>
                      {/* Mağaza adı (qısa) */}
                      <text
                        x={bx + 8}
                        y={by + 31}
                        fill={isTarget ? '#FFFFFF' : '#0B1A2A'}
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        {store.name.length > 15 ? `${store.name.slice(0, 14)}…` : store.name}
                      </text>
                      <text
                        x={bx + 8}
                        y={by + 45}
                        fill={isTarget ? '#BAE6FD' : '#5A6B7C'}
                        fontSize="8.5"
                        fontWeight="500"
                      >
                        {store.categoryLabel.split(' ')[0]}
                      </text>
                    </g>
                  );
                })}

                {/* Google Maps Stilində Canlı Ox Trayektoriyası */}
                {routeVisuals && (
                  <g pointerEvents="none">
                    {/* Xarici tünd göy kontur */}
                    <path
                      d={routeVisuals.d}
                      fill="none"
                      stroke="#00469A"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      filter="url(#routeGlow)"
                    />
                    {/* Daxili parlaq firuzəyi axan xətt */}
                    <path
                      d={routeVisuals.d}
                      fill="none"
                      stroke="#00AEEF"
                      strokeWidth="5.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d={routeVisuals.d}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="2.4"
                      strokeDasharray="6 12"
                      strokeLinecap="round"
                      className="route-path-animated"
                    />
                    {/* Marşrut boyunca yönləndirici oxlar (Google Maps chevrons) */}
                    {routeVisuals.arrows.map((arr, idx) => (
                      <g
                        key={idx}
                        transform={`translate(${arr.x}, ${arr.y}) rotate(${arr.angle})`}
                      >
                        <circle r="7.5" fill="#00469A" stroke="#FFFFFF" strokeWidth="1.5" />
                        <path
                          d="M -2.8 -3 L 2.8 0 L -2.8 3"
                          fill="none"
                          stroke="#FFFFFF"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </g>
                    ))}
                    {/* Təyinat Pini (İsti Qırmızı-Narıncı #E83E1C) */}
                    <g transform={`translate(${routeVisuals.endPoint.x}, ${routeVisuals.endPoint.y})`}>
                      <circle r="11" fill="#E83E1C" opacity="0.22" />
                      <path
                        d="M 0 -22 C -8 -22 -13 -16 -13 -9 C -13 -1 0 10 0 10 C 0 10 13 -1 13 -9 C 13 -16 8 -22 0 -22 Z"
                        fill="#E83E1C"
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <circle cy="-10" r="4" fill="#FFFFFF" />
                    </g>
                  </g>
                )}

                {/* İstifadəçinin Canlı GPS Mövqe Nöqtəsi (Mavi Radar Beacon) */}
                <g transform={`translate(${userPos.x}, ${userPos.y})`} pointerEvents="none">
                  <circle r="13" fill="#00AEEF" className="gps-beacon-ring" />
                  <circle r="12" fill="#00AEEF" opacity="0.22" />
                  <circle r="7.5" fill="#00469A" stroke="#FFFFFF" strokeWidth="2.8" />
                  <rect x="-34" y="-31" width="68" height="18" rx="5" fill="#0B1A2A" />
                  <text
                    x="0"
                    y="-19"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="9"
                    fontWeight="700"
                  >
                    Siz buradasınız
                  </text>
                </g>

                {/* Kompass işarəsi */}
                <g transform="translate(925, 588)">
                  <circle r="20" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
                  <text x="0" y="-6" textAnchor="middle" fill="#E83E1C" fontSize="9.5" fontWeight="800">
                    Ş
                  </text>
                  <polygon points="0,-3 -3,5 0,2 3,5" fill="#00469A" />
                  <text x="0" y="15" textAnchor="middle" fill="#64748B" fontSize="8" fontWeight="600">
                    C
                  </text>
                </g>

                {/* Miqyas şkalası */}
                <g transform="translate(70, 586)">
                  <line x1="0" y1="0" x2="100" y2="0" stroke="#0B1A2A" strokeWidth="2" />
                  <line x1="0" y1="-4" x2="0" y2="4" stroke="#0B1A2A" strokeWidth="2" />
                  <line x1="100" y1="-4" x2="100" y2="4" stroke="#0B1A2A" strokeWidth="2" />
                  <text x="50" y="-7" textAnchor="middle" fill="#5A6B7C" fontSize="10" fontWeight="600">
                    40 metr
                  </text>
                </g>
              </svg>
            </div>
          </div>

          {/* Xəritə İzahatı (Legend) */}
          <div className="px-4 py-3 border-t border-[#0B1A2A]/10 bg-white flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5A6B7C]">
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#00469A] ring-2 ring-[#00AEEF]/40" />
              <span>Canlı mövqeyiniz</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-5 h-1.5 rounded-full bg-[#00AEEF]" />
              <span>Yol trayektoriyası</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-[#E83E1C]" />
              <span>Hədəf mağaza</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-[#00469A]" />
              <span>Yerinizi dəyişmək üçün xəritədə istənilən dəhlizə klikləyin</span>
            </span>
          </div>
        </div>

        {/* SAĞ: Marşrut Bələdçisi və Mağaza Seçimi Paneli */}
        <aside className="lg:col-span-4 space-y-4">
          {activeRoute ? (
            <div className="sadarak-card p-5 bg-white">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#0B1A2A]/10">
                <div>
                  <span className="text-xs font-semibold text-[#E83E1C]">AKTİV MARŞRUT</span>
                  <h2 className="font-heading text-lg font-bold text-[#0B1A2A] mt-0.5">
                    {activeRoute.targetStore.name}
                  </h2>
                  <p className="text-xs text-[#5A6B7C] mt-0.5">
                    {activeRoute.targetStore.korpus} · Sıra {activeRoute.targetStore.sira} · Mağaza{' '}
                    {activeRoute.targetStore.magazaNo}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectTargetStore(null)}
                  className="text-xs font-medium text-[#5A6B7C] hover:text-[#0B1A2A] cursor-pointer"
                >
                  Ləğv et
                </button>
              </div>

              {/* Məsafə və Müddət Metrikası */}
              <div className="grid grid-cols-2 gap-3 py-4 border-b border-[#0B1A2A]/10">
                <div className="bg-[#F8FAFC] rounded-[10px] p-3">
                  <span className="text-xs text-[#5A6B7C] block">Ümumi məsafə</span>
                  <span className="font-heading text-xl font-bold text-[#00469A] tabular-nums">
                    {activeRoute.totalMeters} m
                  </span>
                </div>
                <div className="bg-[#F8FAFC] rounded-[10px] p-3">
                  <span className="text-xs text-[#5A6B7C] block">Piyada müddət</span>
                  <span className="font-heading text-xl font-bold text-[#0B1A2A] tabular-nums">
                    ~{activeRoute.estimatedMinutes} dəq
                  </span>
                </div>
              </div>

              {/* Canlı Yerimə Simulyasiyası & Mağaza Səhifəsi Düymələri */}
              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 py-4 border-b border-[#0B1A2A]/10">
                <button
                  type="button"
                  onClick={handleStartWalkSimulation}
                  className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-[10px] transition-colors cursor-pointer ${
                    isSimulatingWalk
                      ? 'bg-[#E83E1C] text-white hover:bg-[#c83315]'
                      : 'bg-[#16A34A] text-white hover:bg-[#15803D]'
                  }`}
                >
                  {isSimulatingWalk ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Hərəkəti dayandır</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      <span>Marşrut üzrə canlı irəlilə</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onOpenStorePage(activeRoute.targetStore.id)}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-[#00469A] border border-[#00AEEF] hover:bg-[#F0F9FF] rounded-[10px] transition-colors cursor-pointer"
                >
                  <StoreIcon className="w-4 h-4" />
                  <span>Mağazanın səhifəsinə keç</span>
                </button>
              </div>

              {/* Addım-addım Yol Təlimatları (Bələdçi) */}
              <div className="pt-4">
                <h3 className="text-xs font-semibold text-[#5A6B7C] mb-3 flex items-center gap-1.5">
                  <Footprints className="w-3.5 h-3.5 text-[#00AEEF]" />
                  <span>ADDIM-ADDIM BƏLƏDÇİ</span>
                </h3>
                <ol className="space-y-3">
                  {activeRoute.steps.map((step, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className="w-7 h-7 rounded-lg bg-[#F8FAFC] border border-[#0B1A2A]/10 flex items-center justify-center shrink-0 mt-0.5">
                        {getStepIcon(step.direction)}
                      </div>
                      <div className="text-sm leading-snug">
                        <p className="text-[#0B1A2A] font-medium">{step.instruction}</p>
                        {step.distanceMeters > 0 && (
                          <span className="text-xs text-[#5A6B7C] tabular-nums">
                            {step.distanceMeters} metr
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          ) : (
            <div className="sadarak-card p-5 bg-white">
              <div className="flex items-center gap-2.5 mb-2">
                <Navigation className="w-5 h-5 text-[#00469A]" />
                <h2 className="font-heading text-base font-bold text-[#0B1A2A]">
                  Hədəf mağaza seçin
                </h2>
              </div>
              <p className="text-sm text-[#5A6B7C] leading-relaxed">
                Xəritədə istənilən mağazanın üzərinə klikləyin və ya aşağıdan axtarış edib seçin — sistem
                canlı mövqeyinizdən mağazaya qədər ox trayektoriyası ilə ən qısa yolu göstərəcək.
              </p>
            </div>
          )}

          {/* Xəritə daxilində sürətli mağaza axtarışı */}
          <div className="sadarak-card p-4 bg-white">
            <label htmlFor="map-store-search" className="sr-only">
              Xəritədə mağaza və ya məhsul axtar
            </label>
            <div className="relative mb-3">
              <Search className="w-4 h-4 text-[#5A6B7C] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="map-store-search"
                type="text"
                value={mapSearch}
                onChange={(e) => setMapSearch(e.target.value)}
                placeholder="Mağaza, sıra № və ya növ axtar..."
                className="w-full pl-10 pr-3 py-2.5 text-sm bg-[#F8FAFC] border border-[#0B1A2A]/12 rounded-[10px] text-[#0B1A2A] placeholder:text-[#5A6B7C] focus:outline-none focus:ring-2 focus:ring-[#00AEEF] focus:bg-white"
              />
            </div>

            <div className="max-h-[260px] overflow-y-auto divide-y divide-[#0B1A2A]/8">
              {matchingStores.length === 0 ? (
                <p className="text-sm text-[#5A6B7C] py-6 text-center">
                  Uyğun mağaza tapılmadı.
                </p>
              ) : (
                matchingStores.map((store) => {
                  const rating = storeRatings[store.id] || {
                    avg: store.baseRating,
                    count: store.baseReviewCount,
                  };
                  const isSelected = store.id === targetStoreId;
                  return (
                    <button
                      key={store.id}
                      type="button"
                      onClick={() => onSelectTargetStore(store.id)}
                      className={`w-full text-left py-2.5 px-2.5 rounded-[8px] transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                        isSelected ? 'bg-[#EFF6FF]' : 'hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#0B1A2A] truncate">
                          {store.name}
                        </p>
                        <p className="text-xs text-[#5A6B7C] truncate">
                          {store.korpus} · Sıra {store.sira} · {store.magazaNo}
                        </p>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-semibold text-[#0B1A2A] shrink-0 tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-[#F7A614] text-[#F7A614]" />
                        <span>{rating.avg.toFixed(1)}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
};
