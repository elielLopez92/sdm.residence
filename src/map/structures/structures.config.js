import { FRONT_DESK_BOUNDS, FRONT_DESK_FOCUS } from './frontDesk/dimensions.js';

/**
 * Custom 3D structures placed over the map (pure data — no React).
 *
 *  id / type      `type` selects the component in structures/registry.js
 *  anchor         where it goes:
 *                   roadId        road the entrance crosses (the structure is aligned with it,
 *                                 +X = direction of the road's points = into the residence)
 *                   replaceHouses houses (street + number) that it replaces; their position
 *                                 decides WHERE along the road it is placed
 *                   lngLat        fallback position if those houses do not exist (real data)
 *  exactLngLat    the surveyed coordinates (documentation + info panel)
 *  bounds         ground rectangle in the structure's local frame
 *  facts          extra rows for the info panel
 */
export const structureDefs = [
  {
    id: 'front-desk',
    type: 'front-desk',
    enabled: true,
    name: { es: 'Front Desk', en: 'Front Desk' },
    description: {
      es: 'Acceso principal de la residencial: torre con molino de agua, arcos y puertas corredizas.',
      en: 'Main entrance of the residence: tower with a waterwheel, arches and sliding gates.',
    },
    anchor: {
      roadId: 'suenos-del-mar',
      replaceHouses: [
        { street: 'Sueños del Mar', number: '4' },
        { street: 'Sueños del Mar', number: '5' },
      ],
      lngLat: [-117.0918333, 32.4185278],
    },
    exactLngLat: [-117.0918333, 32.4185278], // 32°25'06.7"N 117°05'30.6"W
    exactDms: `32°25'06.7"N 117°05'30.6"W`,
    bounds: FRONT_DESK_BOUNDS,
    focus: FRONT_DESK_FOCUS,
    expandBoundary: true,
    facts: [
      { labelKey: 'panel.towerHeight', value: '14 m' },
      { labelKey: 'panel.coordinates', value: `32°25'06.7"N 117°05'30.6"W` },
    ],
  },
];
