import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ClipboardCheck, History, Home, Newspaper } from 'lucide-react';

const NAV_ITEMS = [
  { path: '/beranda', label: 'Beranda', icon: Home },
  { path: '/audit', label: 'Audit', icon: ClipboardCheck },
  { path: '/media', label: 'Media', icon: Newspaper },
  { path: '/riwayat', label: 'Riwayat', icon: History },
];

export const BottomNav: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isRouteActive = (path: string) => {
    if (path === '/beranda') {
      return location.pathname === '/beranda' || location.pathname === '/panduan';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <nav
      aria-label="Navigasi Utama"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[406px] z-40"
    >
      <div className="bg-white/95 backdrop-blur-md border border-[#D9E2F2] rounded-2xl shadow-[0_8px_28px_rgba(20,40,75,0.12)] px-2 py-1.5 grid grid-cols-4 gap-1">
        {NAV_ITEMS.map((item) => {
          const active = isRouteActive(item.path);
          const Icon = item.icon;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => navigate(item.path)}
              className={`min-h-[48px] flex flex-col items-center justify-center rounded-xl transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                active
                  ? 'bg-[#E8F0FE] text-[#2563EB]'
                  : 'text-[#64748B] hover:text-[#0F1B33] hover:bg-[#F5F7FB]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon className="w-5 h-5" strokeWidth={active ? 2.3 : 1.85} />
              <span
                className={`text-[11px] mt-0.5 whitespace-nowrap leading-none ${
                  active ? 'font-bold text-[#2563EB]' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
