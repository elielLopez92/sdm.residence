import { useEffect } from 'react';
import { useI18n } from '../../i18n/index.js';
import { useMapData } from '../data/index.js';
import { useAppStore } from '../../store/useAppStore.js';
import { CloseIcon } from './icons.jsx';
import { POI_COLORS } from './poiColors.js';
import { PoiIcon } from './poiIcons.jsx';

function Row({ label, value }) {
  if (value === null || value === undefined || value === '') return null;
  return (
    <div className="info-panel__row">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}

/** Bottom sheet (mobile) / floating card (desktop) with the details of the selected item. */
export function InfoPanel() {
  const { t, lang } = useI18n();
  const data = useMapData();
  const selection = useAppStore((s) => s.selection);
  const clearSelection = useAppStore((s) => s.clearSelection);

  useEffect(() => {
    if (!selection) return undefined;
    const onKey = (e) => e.key === 'Escape' && clearSelection();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selection, clearSelection]);

  if (!selection) return null;

  let content = null;
  if (selection.kind === 'house') {
    const house = data.houses.find((h) => h.id === selection.id);
    if (house) {
      const zone = data.zones.find((z) => z.id === house.zone);
      const title =
        house.name ?? [house.street, house.number && `#${house.number}`].filter(Boolean).join(' ');
      content = (
        <>
          <p className="info-panel__kicker">
            {house.amenity ? t('panel.amenity') : t('panel.house')}
          </p>
          <h2 className="info-panel__title">{title}</h2>
          <dl>
            <Row label={t('panel.street')} value={house.street} />
            <Row label={t('panel.number')} value={house.number} />
            <Row label={t('panel.zone')} value={zone?.name} />
            <Row label={t('panel.levels')} value={house.levels} />
            <Row label={t('panel.area')} value={`${house.area} m²`} />
            <Row label={t('panel.height')} value={`${house.height.toFixed(1)} m`} />
          </dl>
        </>
      );
    }
  } else if (selection.kind === 'poi') {
    const poi = data.pois.find((p) => p.id === selection.id);
    if (poi) {
      content = (
        <>
          <p className="info-panel__kicker">{t('panel.place')}</p>
          <h2 className="info-panel__title info-panel__title--icon">
            <span
              className="info-panel__badge"
              style={{ '--poi-color': POI_COLORS[poi.icon] ?? POI_COLORS.pin }}
            >
              <PoiIcon kind={poi.icon} size={16} />
            </span>
            {poi.name[lang]}
          </h2>
          <p className="info-panel__text">{poi.description[lang]}</p>
        </>
      );
    }
  } else if (selection.kind === 'structure') {
    const structure = data.structures.find((x) => x.id === selection.id);
    if (structure) {
      content = (
        <>
          <p className="info-panel__kicker">{t('panel.entrance')}</p>
          <h2 className="info-panel__title info-panel__title--icon">
            <span className="info-panel__badge" style={{ '--poi-color': POI_COLORS.gate }}>
              <PoiIcon kind="gate" size={16} />
            </span>
            {structure.name[lang]}
          </h2>
          <p className="info-panel__text">{structure.description[lang]}</p>
          <dl className="info-panel__facts">
            {structure.facts.map((fact) => (
              <Row key={fact.labelKey} label={t(fact.labelKey)} value={fact.value} />
            ))}
          </dl>
        </>
      );
    }
  }
  if (!content) return null;

  return (
    <aside className="info-panel" role="dialog" aria-live="polite">
      <button
        type="button"
        className="info-panel__close"
        onClick={clearSelection}
        aria-label={t('panel.close')}
        title={t('panel.close')}
      >
        <CloseIcon size={18} />
      </button>
      {content}
    </aside>
  );
}
