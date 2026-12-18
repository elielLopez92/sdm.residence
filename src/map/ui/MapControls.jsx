import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../i18n/index.js';
import { useAuthStore } from '../../auth/useAuthStore.js';
import { useAppStore } from '../../store/useAppStore.js';
import { cameraBus } from '../camera/cameraBus.js';
import {
  CompassNeedle,
  HomeFilledIcon,
  InfoIcon,
  MinusIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
} from './icons.jsx';

/** Compass needle: rotated imperatively from the camera (no React re-render per frame). */
function Compass({ label }) {
  const needle = useRef(null);

  useEffect(() => {
    let unsubscribe = () => {};
    // The controller is created inside the canvas; poll once until it exists, then subscribe.
    const connect = () => {
      const api = cameraBus.api;
      if (!api) return false;
      const paint = (view) => {
        if (needle.current) needle.current.style.transform = `rotate(${view.azimuth}rad)`;
      };
      paint(api.view);
      unsubscribe = api.subscribe(paint);
      return true;
    };
    let timer = 0;
    if (!connect()) {
      timer = window.setInterval(() => {
        if (connect()) window.clearInterval(timer);
      }, 150);
    }
    return () => {
      window.clearInterval(timer);
      unsubscribe();
    };
  }, []);

  return (
    <button
      type="button"
      className="map-btn map-btn--light"
      aria-label={label}
      title={label}
      onClick={() => cameraBus.api?.resetNorth()}
    >
      <span ref={needle} className="compass-needle">
        <CompassNeedle />
      </span>
    </button>
  );
}

export function MapControls() {
  const { t, lang } = useI18n();
  const theme = useAppStore((s) => s.theme);
  const toggleTheme = useAppStore((s) => s.toggleTheme);
  const toggleLang = useAppStore((s) => s.toggleLang);
  const viewMode = useAppStore((s) => s.viewMode);
  const toggleViewMode = useAppStore((s) => s.toggleViewMode);
  const authed = useAuthStore((s) => s.authed);
  const [infoOpen, setInfoOpen] = useState(false);
  // 3 buttons (48 px) + 3 gaps (10 px) sit between the day/night button and the stack bottom
  const themeShift = authed ? '0px' : '174px';

  return (
    <>
      <div className="map-stack map-stack--left">
        <button
          type="button"
          className="map-btn map-btn--dark map-btn--theme"
          style={{ '--theme-shift': themeShift }}
          onClick={toggleTheme}
          aria-label={theme === 'day' ? t('map.toNight') : t('map.toDay')}
          title={theme === 'day' ? t('map.toNight') : t('map.toDay')}
        >
          {theme === 'day' ? <MoonIcon /> : <SunIcon />}
        </button>
        <div className="map-reveal" data-open={authed} inert={!authed} style={{ '--d': '0.3s' }}>
          <button
            type="button"
            className="map-btn map-btn--dark map-btn--text"
            onClick={toggleLang}
            aria-label={t('map.language')}
            title={t('map.language')}
          >
            {lang.toUpperCase()}
          </button>
        </div>
        <div className="map-reveal" data-open={authed} inert={!authed} style={{ '--d': '0.38s' }}>
          <button
            type="button"
            className="map-btn map-btn--dark map-btn--text"
            onClick={toggleViewMode}
            aria-label={viewMode === '3d' ? t('map.to2d') : t('map.to3d')}
            title={viewMode === '3d' ? t('map.to2d') : t('map.to3d')}
          >
            {viewMode === '3d' ? '2D' : '3D'}
          </button>
        </div>
        <div className="map-reveal" data-open={authed} inert={!authed} style={{ '--d': '0.46s' }}>
          <button
            type="button"
            className="map-btn map-btn--dark"
            onClick={() => cameraBus.api?.goHome()}
            aria-label={t('map.home')}
            title={t('map.home')}
          >
            <HomeFilledIcon />
          </button>
        </div>
      </div>

      <div
        className="map-stack map-stack--right map-reveal"
        data-open={authed}
        inert={!authed}
        style={{ '--d': '0.34s' }}
      >
        <div className="map-group">
          <button
            type="button"
            className="map-btn map-btn--light"
            onClick={() => cameraBus.api?.zoom(0.7)}
            aria-label={t('map.zoomIn')}
            title={t('map.zoomIn')}
          >
            <PlusIcon />
          </button>
          <button
            type="button"
            className="map-btn map-btn--light"
            onClick={() => cameraBus.api?.zoom(1 / 0.7)}
            aria-label={t('map.zoomOut')}
            title={t('map.zoomOut')}
          >
            <MinusIcon />
          </button>
          <Compass label={t('map.compass')} />
        </div>
      </div>

      <div
        className="map-info map-reveal"
        data-open={authed}
        inert={!authed}
        style={{ '--d': '0.5s' }}
      >
        {infoOpen && <p className="map-info__text">{t('map.attribution')}</p>}
        <button
          type="button"
          className="map-btn map-btn--light map-btn--small"
          onClick={() => setInfoOpen((v) => !v)}
          aria-expanded={infoOpen}
          aria-label={t('map.info')}
          title={t('map.info')}
        >
          <InfoIcon />
        </button>
      </div>
    </>
  );
}
