import React, { useEffect, useState } from 'react';
import { BrandLogo } from './BrandLogo';

interface SplashScreenProps {
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setFading(true), 1200);
    const doneTimer = window.setTimeout(() => onFinish(), 1520);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onFinish]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#0B1F3F] transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-[430px] h-full relative overflow-hidden bg-[linear-gradient(145deg,#0B1F3F_0%,#14284B_52%,#1D4ED8_100%)] flex flex-col items-center justify-center px-8 text-center">
        <div aria-hidden="true" className="absolute inset-0 pc-dot-grid-hero" />
        <div
          aria-hidden="true"
          className="absolute -top-16 -right-12 w-56 h-56 rounded-full bg-[#22D3EE]/30 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-16 -left-12 w-56 h-56 rounded-full bg-[#3B82F6]/30 blur-3xl"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-4 pc-splash-logo ring-1 ring-white/20 rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.28)]">
            <BrandLogo size="lg" />
          </div>
          <h1 className="font-sora text-[30px] font-extrabold tracking-[-0.025em] pc-splash-logo">
            <span className="text-white">Press</span>
            <span className="bg-gradient-to-r from-[#22D3EE] to-[#5EEAD4] bg-clip-text text-transparent">
              Check
            </span>
          </h1>
          <p className="mt-2 text-sm font-medium text-white/80 pc-splash-tagline">
            Cek dulu sebelum publik melihat.
          </p>
        </div>
      </div>
    </div>
  );
};
