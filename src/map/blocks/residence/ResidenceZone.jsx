import { PlacedBlock } from '../../core/PlacedBlock.jsx';
import { useMapData } from '../../data/index.js';
import { GreenArea } from './GreenArea.jsx';
import { HousesZone } from './HousesZone.jsx';
import { ResidencePois } from './ResidencePois.jsx';
import { StreetLabels } from './StreetLabels.jsx';
import { residenceConfig } from './residence.config.js';

/**
 * Root of the residence (matches residence_architecture.png):
 *
 *   ResidenceZone
 *   ├─ GreenArea   × parks inside the blue line
 *   ├─ HousesZone  × one per street side ── House × n
 *   ├─ custom blocks (residence.config.js)
 *   ├─ StreetLabels      (inside the blue line only)
 *   └─ ResidencePois     (inside the blue line only)
 */
export function ResidenceZone() {
  const data = useMapData();
  const greenAreas = data.areas.filter((a) => a.kind === 'park' && a.inResidence);
  const zones = data.zones.filter((z) => !residenceConfig.hiddenZones.includes(z.id));

  return (
    <group name="ResidenceZone">
      {greenAreas.map((area) => (
        <GreenArea key={area.id} area={area} />
      ))}
      {zones.map((zone) => (
        <HousesZone key={zone.id} zone={zone} />
      ))}
      {residenceConfig.customBlocks.map(({ id, ...block }) => (
        <PlacedBlock key={id} {...block} />
      ))}
      <StreetLabels />
      <ResidencePois />
    </group>
  );
}
