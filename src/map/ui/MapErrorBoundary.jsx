import { Component } from 'react';
import { translate } from '../../i18n/index.js';
import { useAppStore } from '../../store/useAppStore.js';

/** Shows a friendly message if WebGL is missing or the scene throws. */
export class MapErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    console.error('[map] render error', error);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const lang = useAppStore.getState().lang;
    return (
      <div className="map-error" role="alert">
        <p>{translate(lang, 'map.error')}</p>
        <button
          type="button"
          className="map-error__retry"
          onClick={() => this.setState({ failed: false })}
        >
          {translate(lang, 'map.retry')}
        </button>
      </div>
    );
  }
}
