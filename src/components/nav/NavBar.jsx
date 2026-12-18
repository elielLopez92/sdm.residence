import { NavLink, useLocation } from 'react-router-dom';
import { useI18n } from '../../i18n/index.js';
import { NAV_ITEMS } from './navItems.js';
import './nav.css';

const isActive = (to, pathname) => (to === '/' ? pathname === '/' : pathname.startsWith(to));

/**
 * Responsive navigation: bottom bar on phones, side rail on tablets / desktop.
 * The "pill" slides between tabs using only `transform` (GPU friendly, very low cost).
 */
export function NavBar({ hidden = false }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const activeIndex = Math.max(
    0,
    NAV_ITEMS.findIndex((item) => isActive(item.to, pathname)),
  );

  return (
    <nav
      className="navbar"
      data-hidden={hidden}
      inert={hidden}
      aria-label={t('nav.label')}
      style={{ '--count': NAV_ITEMS.length, '--active': activeIndex }}
    >
      <div className="navbar__track">
        <span className="navbar__pill" aria-hidden="true" />
        <ul className="navbar__list">
          {NAV_ITEMS.map(({ to, labelKey, Icon }) => (
            <li key={to}>
              <NavLink to={to} end={to === '/'} className="navbar__link">
                <Icon />
                <span className="navbar__label">{t(labelKey)}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
