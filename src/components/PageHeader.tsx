import React from 'react';
import { ArrowLeft } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backLabel = 'Kembali',
  rightSlot,
}) => {
  return (
    <header className="relative overflow-hidden min-h-[96px] rounded-b-[26px] px-4 pt-4 pb-5 bg-[linear-gradient(135deg,#0B1F3F_0%,#14284B_55%,#1D4ED8_100%)] text-white shadow-[0_8px_24px_rgba(11,31,63,0.14)]">
      {/* Dot pattern & ambient glow */}
      <div aria-hidden="true" className="absolute inset-0 pc-dot-grid-hero" />
      <div
        aria-hidden="true"
        className="absolute -top-10 -right-10 w-36 h-36 rounded-full bg-[#22D3EE]/25 blur-2xl"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-10 -left-10 w-32 h-32 rounded-full bg-[#3B82F6]/25 blur-2xl"
      />

      <div className="relative z-10 flex items-center justify-between gap-2.5 pt-1">
        <div className="flex items-center gap-3 min-w-0">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="w-11 h-11 rounded-xl bg-white/12 border border-white/20 backdrop-blur-[8px] flex items-center justify-center text-white hover:bg-white/20 pc-interactive shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="font-sora text-lg font-bold tracking-tight text-white truncate">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-white/80 truncate mt-0.5">{subtitle}</p>
            )}
          </div>
        </div>

        {rightSlot && <div className="shrink-0">{rightSlot}</div>}
      </div>
    </header>
  );
};
