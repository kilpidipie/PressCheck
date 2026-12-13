import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { SplashScreen } from './components/SplashScreen';
import { AuditPage } from './pages/AuditPage';
import { GuidePage } from './pages/GuidePage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { MediaPage } from './pages/MediaPage';
import { MediaProfilePage } from './pages/MediaProfilePage';

export default function App() {
  const [showSplash, setShowSplash] = useState<boolean>(() => {
    try {
      const seen = sessionStorage.getItem('presscheck_splash_seen');
      if (seen) return false;
      sessionStorage.setItem('presscheck_splash_seen', '1');
      return true;
    } catch {
      return true;
    }
  });

  return (
    <BrowserRouter>
      {showSplash && <SplashScreen onFinish={() => setShowSplash(false)} />}
      <AppShell>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/audit" element={<AuditPage />} />
          <Route path="/media" element={<MediaPage />} />
          <Route path="/media/:id" element={<MediaProfilePage />} />
          <Route path="/riwayat" element={<HistoryPage />} />
          <Route path="/panduan" element={<GuidePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell>
    </BrowserRouter>
  );
}
