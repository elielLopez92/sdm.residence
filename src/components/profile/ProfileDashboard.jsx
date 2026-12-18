import { useState } from 'react';
import { useI18n } from '../../i18n/index.js';
import {
  filterRecords,
  formatMoney,
  formatMonth,
  initials,
  landStats,
  maintenanceStats,
} from '../../profile/payments.js';
import { DonutProgress } from './DonutProgress.jsx';
import './profile.css';

const FILTERS = [
  ['all', 'profile.filterAll'],
  ['paid', 'profile.filterPaid'],
  ['pending', 'profile.filterPending'],
];

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
function ClockIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

function LandCard({ land }) {
  const { t, lang } = useI18n();
  const s = landStats(land);
  return (
    <section className="pcard pcard--land" aria-labelledby="land-title">
      <header className="pcard__head">
        <h2 id="land-title">{t('profile.landTitle')}</h2>
        <p>{t('profile.landSubtitle')}</p>
      </header>

      <div className="land">
        <DonutProgress
          fraction={s.fraction}
          label={`${s.paid} ${t('profile.of')} ${s.total} ${t('profile.progressLabel')} (${s.percent}%)`}
        >
          <strong className="land__percent">{s.percent}%</strong>
          <span className="land__ratio">
            {s.paid} {t('profile.of')} {s.total}
          </span>
        </DonutProgress>

        <dl className="land__facts">
          <div className="fact fact--ok">
            <dt>
              <i className="dot dot--arc" /> {t('profile.paidLabel')}
            </dt>
            <dd>
              {s.paid} {t('profile.payments')}
            </dd>
          </div>
          <div className="fact">
            <dt>
              <i className="dot dot--track" /> {t('profile.remainingLabel')}
            </dt>
            <dd>
              {s.remaining} {t('profile.payments')}
            </dd>
          </div>
          <div className="fact fact--wide">
            <dt>{t('profile.perMonth')}</dt>
            <dd>{formatMoney(land.monthlyAmount, lang)}</dd>
          </div>
        </dl>
      </div>

      <dl className="totals">
        <div>
          <dt>{t('profile.paidTotal')}</dt>
          <dd>{formatMoney(s.paidAmount, lang)}</dd>
        </div>
        <div>
          <dt>{t('profile.remainingTotal')}</dt>
          <dd>{formatMoney(s.remainingAmount, lang)}</dd>
        </div>
      </dl>
    </section>
  );
}

function MaintenanceCard({ maintenance }) {
  const { t, lang } = useI18n();
  const [filter, setFilter] = useState('all');
  const s = maintenanceStats(maintenance.records, maintenance.monthlyAmount);
  const rows = filterRecords([...maintenance.records], filter);
  const timeline = filterRecords([...maintenance.records], 'all').reverse(); // oldest → newest

  return (
    <section className="pcard pcard--maint" aria-labelledby="maint-title">
      <header className="pcard__head">
        <h2 id="maint-title">{t('profile.maintTitle')}</h2>
        <p>
          {t('profile.maintSubtitle')} · {formatMoney(maintenance.monthlyAmount, lang)}
        </p>
      </header>

      <div className="summary">
        <div className="summary__pill summary__pill--ok">
          <strong>{s.paid}</strong> {t('profile.paidCount')}
        </div>
        <div className="summary__pill summary__pill--warn">
          <strong>{s.pending}</strong> {t('profile.pendingCount')}
        </div>
        <div className="summary__due">
          <span>{t('profile.balanceDue')}</span>
          <strong className={s.dueAmount ? 'is-warn' : 'is-ok'}>
            {s.dueAmount ? formatMoney(s.dueAmount, lang) : t('profile.upToDate')}
          </strong>
        </div>
      </div>

      <div className="timeline" role="img" aria-label={t('profile.timeline')}>
        {timeline.map((r) => (
          <span
            key={`${r.year}-${r.month}`}
            className={`timeline__cell timeline__cell--${r.status}`}
            title={`${formatMonth(r, lang)} · ${t(r.status === 'paid' ? 'profile.statusPaid' : 'profile.statusPending')}`}
          />
        ))}
      </div>

      <div className="filters" role="group" aria-label={t('profile.maintSubtitle')}>
        {FILTERS.map(([id, key]) => (
          <button
            key={id}
            type="button"
            className="filters__btn"
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {t(key)}
          </button>
        ))}
      </div>

      {rows.length === 0 ? (
        <p className="empty">{t('profile.noRecords')}</p>
      ) : (
        <ul className="records">
          {rows.map((r) => {
            const paid = r.status === 'paid';
            return (
              <li key={`${r.year}-${r.month}`} className={`record record--${r.status}`}>
                <span className="record__icon">{paid ? <CheckIcon /> : <ClockIcon />}</span>
                <span className="record__main">
                  <strong>{formatMonth(r, lang)}</strong>
                  <small>{formatMoney(maintenance.monthlyAmount, lang)}</small>
                </span>
                <span className="record__status">
                  {t(paid ? 'profile.statusPaid' : 'profile.statusPending')}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** The resident's dashboard: who they are, their lot, land payment progress, maintenance history. */
export function ProfileDashboard({ profile, onSignOut, signOutLabel }) {
  const { t } = useI18n();
  const { resident, email, property, land, maintenance } = profile;
  return (
    <div className="profile">
      <div className="profile__grid">
        <section className="pcard pcard--id" aria-label={t('profile.title')}>
          <div className="id">
            <span className="id__avatar" aria-hidden="true">
              {initials(resident)}
            </span>
            <div className="id__text">
              <small>{t('profile.resident')}</small>
              <h1>{resident}</h1>
              <a href={`mailto:${email}`}>{email}</a>
            </div>
          </div>

          <dl className="property" aria-label={t('profile.property')}>
            <div>
              <dt>{t('profile.lot')}</dt>
              <dd>{property.lot}</dd>
            </div>
            <div>
              <dt>{t('profile.block')}</dt>
              <dd>{property.block}</dd>
            </div>
            <div>
              <dt>{t('profile.area')}</dt>
              <dd>
                {property.areaM2} <small>{t('profile.areaUnit')}</small>
              </dd>
            </div>
          </dl>

          <button type="button" className="signout signout--block" onClick={onSignOut}>
            {signOutLabel}
          </button>
        </section>

        <LandCard land={land} />
        <MaintenanceCard maintenance={maintenance} />
      </div>
    </div>
  );
}
