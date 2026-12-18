import { lazy, Suspense, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { useAuthStore } from '../auth/useAuthStore.js';
import { LoginOverlay } from '../components/auth/LoginOverlay.jsx';
import { NavBar } from '../components/nav/NavBar.jsx';
import { useI18n } from '../i18n/index.js';
import ChatPage from '../pages/ChatPage.jsx';
import ClubHousePage from '../pages/ClubHousePage.jsx';
import NewsPage from '../pages/NewsPage.jsx';
import ProfilePage from '../pages/ProfilePage.jsx';

// The 3D map (three.js) is a separate chunk: other tabs never pay for it.
const HomePage = lazy(() => import('../pages/HomePage.jsx'));

export function AppLayout() {
  const location = useLocation();
  const authed = useAuthStore((s) => s.authed);
  // Logged out, every URL shows the Home map (locked on the front view) under the login card.
  const pathname = authed ? location.pathname : '/';
  const { t } = useI18n();
  const isHome = pathname === '/';

  // Mount the map the first time Home is shown, then keep it alive (camera + GPU state kept).
  const [mapMounted, setMapMounted] = useState(isHome);
  if (isHome && !mapMounted) setMapMounted(true);

  return (
    <div className="app" data-auth={authed ? 'in' : 'out'}>
      <main className="app__main">
        {mapMounted && (
          <Suspense fallback={<div className="app__loading">{t('map.loading')}</div>}>
            <HomePage active={isHome} />
          </Suspense>
        )}
        <Routes location={authed ? location : { pathname: '/' }}>
          <Route path="/" element={null} />
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/club-house" element={<ClubHousePage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <NavBar hidden={!authed} />
      <LoginOverlay />
    </div>
  );
}
