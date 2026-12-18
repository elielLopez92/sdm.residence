import { HashRouter } from 'react-router-dom';
import { AppLayout } from './AppLayout.jsx';
import { useDocumentTheme } from './useDocumentTheme.js';

// HashRouter: works from any static host, from file:// and inside Capacitor — no server rewrites.
export default function App() {
  useDocumentTheme();
  return (
    <HashRouter>
      <AppLayout />
    </HashRouter>
  );
}
