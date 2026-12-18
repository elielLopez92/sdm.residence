import { PartMeshes } from '../PartMeshes.jsx';
import { buildLamps } from './geometry.js';

/** Two street lamps along the entrance road (not clickable). */
export function StreetLamps({ dims }) {
  return <PartMeshes build={buildLamps} dims={dims} pickable={false} />;
}
