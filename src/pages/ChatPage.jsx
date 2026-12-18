import { NavChatIcon } from '../map/ui/icons.jsx';
import { EmptyPage } from './EmptyPage.jsx';

export default function ChatPage() {
  return (
    <EmptyPage
      Icon={NavChatIcon}
      titleKey="pages.chat.title"
      descriptionKey="pages.chat.description"
    />
  );
}
