import { Gazebo } from '../examples/Gazebo.jsx';

/**
 * Composition of the residence. Edit this file to add / remove pieces:
 *
 *  - hiddenZones   ids of HousesZone blocks to skip (see `data.zones`, e.g. 'atenea-a')
 *  - customBlocks  hand-made components placed with real coordinates or local meters
 *      { id, Component, lngLat: [lng, lat] }            ← paste OSM / Google coordinates
 *      { id, Component, position: [x, z], rotation }    ← meters from the residence origin
 *      optional: props → forwarded to the component
 *
 * Houses, zones and green areas come from the GeoJSON dataset automatically.
 */
export const residenceConfig = {
  hiddenZones: [],
  customBlocks: [
    {
      id: 'gazebo-parque',
      Component: Gazebo,
      lngLat: [-117.0884, 32.41925],
      rotation: 0.3,
    },
  ],
};
