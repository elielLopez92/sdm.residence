import { useEffect, useState } from 'react';

/** `true` once the bundled Inter font is ready (so canvas text is drawn with it). */
export function useFontReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    const fonts = typeof document !== 'undefined' ? document.fonts : null;
    if (!fonts?.load) return undefined;
    fonts
      .load('600 48px Inter')
      .then(() => alive && setReady(true))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}
