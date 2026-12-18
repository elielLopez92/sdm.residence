import { House } from './House.jsx';

/** A group of houses (one street side). Mirrors the "Houses zone" block of the architecture diagram. */
export function HousesZone({ zone }) {
  return (
    <group name={`HousesZone-${zone.id}`}>
      {zone.houses.map((house) => (
        <House key={house.id} house={house} />
      ))}
    </group>
  );
}
