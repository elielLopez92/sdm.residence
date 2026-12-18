import { PartMeshes } from '../PartMeshes.jsx';
import { buildArchWall } from './geometry.js';

/** The three-arch terracotta wall next to the gate. */
export function ArchWall({ dims }) {
  return <PartMeshes build={buildArchWall} dims={dims} />;
}
