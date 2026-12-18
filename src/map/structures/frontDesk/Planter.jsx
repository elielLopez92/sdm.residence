import { PartMeshes } from '../PartMeshes.jsx';
import { buildPlanter } from './geometry.js';

/** Curved planter with hedge and agaves, in front of the wheel (not clickable). */
export function Planter({ dims }) {
  return <PartMeshes build={buildPlanter} dims={dims} pickable={false} />;
}
