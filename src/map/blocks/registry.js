import { Ground } from './ground/Ground.jsx';
import { Coastline } from './ground/Coastline.jsx';
import { ContextAreas } from './ground/ContextAreas.jsx';
import { Roads } from './roads/Roads.jsx';
import { ContextBuildings } from './context/ContextBuildings.jsx';
import { ResidenceBoundary } from './context/ResidenceBoundary.jsx';
import { ResidenceZone } from './residence/ResidenceZone.jsx';
import { Trees } from './trees/Trees.jsx';
import { StructuresLayer } from '../structures/StructuresLayer.jsx';

/**
 * THE block registry — the single place that decides what the map is made of.
 *
 *   Add a block     → create a component, add one line here.
 *   Remove a block  → delete its line (or set `enabled: false`).
 *   Reorder         → ground layers are ordered by `renderOrder` (materials/palette.js),
 *                      not by this list.
 *
 * Entry: { id: string, Component, props?: object, enabled?: boolean }
 */
export const mapBlocks = [
  { id: 'ground', Component: Ground },
  { id: 'coastline', Component: Coastline },
  { id: 'context-areas', Component: ContextAreas },
  { id: 'roads', Component: Roads },
  { id: 'context-buildings', Component: ContextBuildings },
  { id: 'residence-boundary', Component: ResidenceBoundary },
  { id: 'residence', Component: ResidenceZone },
  { id: 'trees', Component: Trees },
  { id: 'structures', Component: StructuresLayer },
];
