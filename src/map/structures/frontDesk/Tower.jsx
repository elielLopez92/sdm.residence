import { PartMeshes } from '../PartMeshes.jsx';
import { buildTower } from './geometry.js';

/** The cream stucco tower: windows with grille, arched door, antennas. */
export function Tower({ dims }) {
  return <PartMeshes build={buildTower} dims={dims} />;
}
