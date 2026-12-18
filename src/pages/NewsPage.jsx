import { NavNewsIcon } from '../map/ui/icons.jsx';
import { EmptyPage } from './EmptyPage.jsx';

export default function NewsPage() {
  return (
    <EmptyPage
      Icon={NavNewsIcon}
      titleKey="pages.news.title"
      descriptionKey="pages.news.description"
    />
  );
}
