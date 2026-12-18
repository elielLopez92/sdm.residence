import { useEffect, useState } from 'react';
import { ringDash } from '../../profile/payments.js';

const SIZE = 176;
const STROKE = 18;
const RADIUS = (SIZE - STROKE) / 2;

/**
 * Progress ring (donut) in plain SVG — no chart library, so it is tiny, works offline and renders
 * the same on Android / iOS WebViews. The arc grows from 0 on mount (one CSS transition).
 */
export function DonutProgress({ fraction, label, children }) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const { circumference, dash } = ringDash(shown ? fraction : 0, RADIUS);
  return (
    <div className="donut" role="img" aria-label={label}>
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true">
        <circle
          className="donut__track"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
        />
        <circle
          className="donut__arc"
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference - dash}`}
          transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
        />
      </svg>
      <div className="donut__center">{children}</div>
    </div>
  );
}
