import { useMapData } from '../data/index.js';
import { structureComponents } from './registry.js';

/** Map block: renders every custom 3D structure (Front Desk...). */
export function StructuresLayer() {
  const { structures } = useMapData();
  return (
    <group name="Structures">
      {structures.map((structure) => {
        const Component = structureComponents[structure.type];
        return Component ? <Component key={structure.id} structure={structure} /> : null;
      })}
    </group>
  );
}
