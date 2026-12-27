import React, { useState } from 'react';
import { MapPin, Menu, X } from 'lucide-react';
import { ActiveView } from '../types';
import { SadarakLogo } from './SadarakLogo';

interface HeaderProps {
  activeView: ActiveView;
  onNavigate: (view: ActiveView) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeView, onNavigate }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'stores', label: 'Mağazalar' },
    { id: 'map', label: 'Xəritə' },
    { id: 'products', label: 'Məhsullar' },
    { id: 'guide', label: 'Bələdçi' },
  ];

  const handleNavClick = (id: ActiveView) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#0B1A2A]/10">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-8">
        {/* Zona 1: Sədərək Rəsmi Loqosu (Brendbook: ağ fon, sol tərəf) */}
        <button
          type="button"
          onClick={() => handleNavClick('stores')}
          className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF] rounded-lg py-1 cursor-pointer"
          aria-label="Sədərək Ticarət Mərkəzi — Ana səhifə"
        >
          <SadarakLogo compact />
        </button>

        {/* Zona 2: Tək sətirli təmiz naviqasiya linkləri */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Əsas menyu">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'store-detail' && item.id === 'stores');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`relative py-2 text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF] rounded-md ${
                  isActive
                    ? 'text-[#00469A] font-semibold'
                    : 'text-[#5A6B7C] hover:text-[#0B1A2A]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span
                    className="absolute left-0 right-0 -bottom-[1px] h-[2.5px] bg-[#00AEEF] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zona 3: 1 Əsas Aksiya Düyməsi — Xəritəyə birbaşa keçid */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNavClick('map')}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#16A34A]"
          >
            <MapPin className="w-4 h-4" />
            <span>Canlı Xəritə</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-[10px] text-[#0B1A2A] hover:bg-[#F8FAFC] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00AEEF]"
            aria-label={mobileMenuOpen ? 'Menyunu bağla' : 'Menyunu aç'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobil menyu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-[#0B1A2A]/10 px-4 py-3 space-y-1 shadow-lg">
          {navItems.map((item) => {
            const isActive =
              activeView === item.id || (activeView === 'store-detail' && item.id === 'stores');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`w-full text-left px-3.5 py-2.5 rounded-[10px] text-[15px] font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#EFF6FF] text-[#00469A] font-semibold'
                    : 'text-[#0B1A2A] hover:bg-[#F8FAFC]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <div className="pt-2 border-t border-[#0B1A2A]/10">
            <button
              type="button"
              onClick={() => handleNavClick('map')}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-[10px] cursor-pointer"
            >
              <MapPin className="w-4 h-4" />
              <span>Canlı Xəritəni Aç</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
