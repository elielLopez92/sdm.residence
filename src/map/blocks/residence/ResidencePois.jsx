import { Html } from '@react-three/drei';
import { cameraBus } from '../../camera/cameraBus.js';
import { useMapData } from '../../data/index.js';
import { POI_COLORS } from '../../ui/poiColors.js';
import { PoiIcon } from '../../ui/poiIcons.jsx';
import { useAuthStore } from '../../../auth/useAuthStore.js';
import { useAppStore } from '../../../store/useAppStore.js';

/** Round Mapbox-style icons with name. Only POIs inside the residence are rendered. */
export function ResidencePois() {
  const { pois } = useMapData();
  const lang = useAppStore((s) => s.lang);
  const selection = useAppStore((s) => s.selection);
  const select = useAppStore((s) => s.select);
  const interactive = useAuthStore((s) => s.authed);

  return (
    <group name="ResidencePois">
      {pois
        .filter((p) => p.inResidence)
        .map((poi) => {
          const active = selection?.kind === 'poi' && selection.id === poi.id;
          return (
            <Html
              key={poi.id}
              position={[poi.position[0], 4, poi.position[1]]}
              center
              zIndexRange={[20, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div className={`poi${active ? ' poi--active' : ''}`}>
                <button
                  type="button"
                  className="poi__icon"
                  style={{ '--poi-color': POI_COLORS[poi.icon] ?? POI_COLORS.pin }}
                  aria-label={poi.name[lang]}
                  tabIndex={interactive ? 0 : -1}
                  onClick={() => {
                    if (!interactive) return;
                    select({ kind: 'poi', id: poi.id });
                    cameraBus.api?.focus(poi.position[0], poi.position[1], 110);
                  }}
                >
                  <PoiIcon kind={poi.icon} />
                </button>
                <span className="poi__label">{poi.name[lang]}</span>
              </div>
            </Html>
          );
        })}
    </group>
  );
}
