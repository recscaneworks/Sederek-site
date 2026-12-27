import React from 'react';

interface SadarakLogoProps {
  compact?: boolean;
  className?: string;
}

const OFFICIAL_LOGO_PATH =
  '/assets/aistudio/Gemini_Generated_Image_e9baf16e84811d43_05fcaf49.jpeg';

/**
 * Sədərək Ticarət Mərkəzinin istifadəçi tərəfindən təqdim olunmuş rəsmi loqosu
 */
export const SadarakLogo: React.FC<SadarakLogoProps> = ({ compact = false, className = '' }) => {
  return (
    <span
      className={`inline-flex items-center justify-center overflow-hidden select-none shrink-0 bg-white rounded-md ${
        compact ? 'h-[58px] w-[76px]' : 'h-[76px] w-[98px]'
      } ${className}`}
    >
      <img
        src={OFFICIAL_LOGO_PATH}
        alt="Sədərək Ticarət Mərkəzi"
        referrerPolicy="no-referrer"
        className="w-full h-full object-contain scale-[1.28] mix-blend-multiply"
      />
    </span>
  );
};
