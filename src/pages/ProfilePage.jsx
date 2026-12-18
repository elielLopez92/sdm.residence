import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../auth/useAuthStore.js';
import { ProfileDashboard } from '../components/profile/ProfileDashboard.jsx';
import { useI18n } from '../i18n/index.js';
import { cameraBus } from '../map/camera/cameraBus.js';
import { DEMO_PROFILE } from '../profile/demoProfile.js';
import { useAppStore } from '../store/useAppStore.js';

/** Profile = the resident's dashboard (demo data for now) + sign out. */
export default function ProfilePage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);
  const clearSelection = useAppStore((s) => s.clearSelection);

  const signOut = () => {
    clearSelection();
    navigate('/'); // back to the map, which returns to the front view under the login card
    cameraBus.api?.goHome();
    logout();
  };

  return (
    <ProfileDashboard profile={DEMO_PROFILE} onSignOut={signOut} signOutLabel={t('auth.logout')} />
  );
}
