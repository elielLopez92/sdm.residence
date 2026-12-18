import { NavClubIcon } from '../map/ui/icons.jsx';
import { EmptyPage } from './EmptyPage.jsx';

export default function ClubHousePage() {
  return (
    <EmptyPage
      Icon={NavClubIcon}
      titleKey="pages.club.title"
      descriptionKey="pages.club.description"
    />
  );
}
