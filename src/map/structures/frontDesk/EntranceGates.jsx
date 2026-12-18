import { PartMeshes } from '../PartMeshes.jsx';
import { buildEntrance } from './geometry.js';

/** Orange pillars and sliding gates (right group + mirrored left group) and the fence. */
export function EntranceGates({ dims }) {
  return <PartMeshes build={buildEntrance} dims={dims} />;
}
