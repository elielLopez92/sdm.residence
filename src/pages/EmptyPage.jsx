import { useI18n } from '../i18n/index.js';

/** Shared placeholder for the pages that are not built yet. */
export function EmptyPage({ Icon, titleKey, descriptionKey, children }) {
  const { t } = useI18n();
  return (
    <section className="empty-page">
      <div className="empty-page__icon">
        <Icon width={34} height={34} />
      </div>
      <h1>{t(titleKey)}</h1>
      <p>{t(descriptionKey)}</p>
      <span className="empty-page__badge">{t('pages.comingSoon')}</span>
      {children}
    </section>
  );
}
