import {
  NavChatIcon,
  NavClubIcon,
  NavHomeIcon,
  NavNewsIcon,
  NavProfileIcon,
} from '../../map/ui/icons.jsx';

/** Add / remove / reorder tabs here. The indicator and layout adapt automatically. */
export const NAV_ITEMS = [
  { to: '/', labelKey: 'nav.home', Icon: NavHomeIcon },
  { to: '/chat', labelKey: 'nav.chat', Icon: NavChatIcon },
  { to: '/club-house', labelKey: 'nav.club', Icon: NavClubIcon },
  { to: '/news', labelKey: 'nav.news', Icon: NavNewsIcon },
  { to: '/profile', labelKey: 'nav.profile', Icon: NavProfileIcon },
];
