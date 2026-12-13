import React from 'react';
import { useLocation } from 'react-router-dom';
import { BottomNav } from './BottomNav';

interface AppShellProps {
  children: React.ReactNode;
  hideBottomNav?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({ children, hideBottomNav = false }) => {
  const location = useLocation();
  const isWelcome = location.pathname === '/';
  const isHome = location.pathname === '/beranda';
  const shouldHideBottomNav = hideBottomNav || isWelcome;

  return (
    <div className="min-h-dvh w-full bg-[#DFE8F5] flex justify-center">
      <div className="w-full max-w-[430px] min-h-dvh bg-gradient-to-b from-[#F5F7FB] via-[#F2F6FE] to-[#EAF1FF] relative flex flex-col overflow-x-hidden sm:border-x sm:border-[#D9E2F2] sm:shadow-[0_14px_44px_rgba(11,31,63,0.10)]">
        {/* Ambient subtle light-blue blobs behind content (skip on full-screen Welcome) */}
        {!isWelcome && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden z-0"
          >
            <div className="absolute -top-12 -right-16 w-64 h-64 rounded-full bg-[#3B82F6]/15 blur-3xl" />
            <div className="absolute bottom-24 -left-20 w-72 h-72 rounded-full bg-[#22D3EE]/15 blur-3xl" />
            {!isHome && <div className="absolute inset-0 pc-dot-grid-light" />}
          </div>
        )}

        <main className={`relative z-10 flex-1 ${shouldHideBottomNav ? '' : 'pb-24'}`}>
          {children}
        </main>
        {!shouldHideBottomNav && <BottomNav />}
      </div>
    </div>
  );
};
