import { MapView } from '../map/MapView.jsx';
import { MapErrorBoundary } from '../map/ui/MapErrorBoundary.jsx';

/** Home = the 3D residence map. `active` pauses rendering while another tab is shown. */
export default function HomePage({ active }) {
  return (
    <div className="home-page" hidden={!active}>
      <MapErrorBoundary>
        <MapView active={active} />
      </MapErrorBoundary>
    </div>
  );
}
