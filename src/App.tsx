import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell';
import { UserProvider } from './context/UserContext';
import { AuditPage } from './pages/AuditPage';
import { GuidePage } from './pages/GuidePage';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage } from './pages/HomePage';
import { MediaPage } from './pages/MediaPage';
import { MediaProfilePage } from './pages/MediaProfilePage';
import { WelcomePage } from './pages/WelcomePage';

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route path="/" element={<WelcomePage />} />
            <Route path="/beranda" element={<HomePage />} />
            <Route path="/audit" element={<AuditPage />} />
            <Route path="/media" element={<MediaPage />} />
            <Route path="/media/:id" element={<MediaProfilePage />} />
            <Route path="/riwayat" element={<HistoryPage />} />
            <Route path="/panduan" element={<GuidePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </UserProvider>
  );
}
