// ---------------------------------------------------------------------------
// HAND-TRACED SOURCE (screenshot pixels)
//
// Everything in this file is expressed in PIXELS of `map_target.png`
// (1385 x 456, x → right, y → down). The generator converts it to meters and
// then to lng/lat GeoJSON using the real coordinates of the residence center.
//
// This is a *starter dataset*. To use real OpenStreetMap data instead, replace the
// files in `src/map/data/*.geo.json` (see docs/DATA.md) — this file is then optional.
// ---------------------------------------------------------------------------

export const IMAGE = {
  width: 1385,
  height: 456,
  // Calibration: 1 screenshot pixel ≈ 0.7 m (estimated from the roundabout, lot widths and
  // the toll-road width). Adjust here and re-run `npm run data:generate` (docs/CALIBRATION.md).
  metersPerPixel: 0.7,
};

// Real-world coordinates of the residence center (given by the project owner):
// 32°25'06.0"N 117°05'18.0"W
export const RESIDENCE_CENTER_DMS = {
  lat: [32, 25, 6, 'N'],
  lng: [117, 5, 18, 'W'],
};

// Blue line of the screenshot = limit of the residence.
export const RESIDENCE_PX = [
  [965, 8],
  [1230, 8],
  [1270, 28],
  [1305, 70],
  [1320, 130],
  [1330, 190],
  [1345, 240],
  [1358, 290],
  [1358, 325],
  [1356, 360],
  [1345, 400],
  [1315, 430],
  [1255, 445],
  [1170, 453],
  [1150, 440],
  [1130, 420],
  [1100, 397],
  [1040, 396],
  [960, 398],
  [900, 412],
  [850, 415],
  [780, 392],
  [730, 352],
  [705, 312],
  [700, 285],
  [740, 262],
  [790, 205],
  [850, 140],
  [900, 90],
  [935, 45],
];

export const ROUNDABOUT = {
  id: 'glorieta',
  center: [1181, 267],
  ringRadiusM: 8.5,
  islandRadiusM: 5.2,
};

// highway classes → width in meters (the motorway is drawn as one wide band with a median line)
export const ROAD_WIDTH = {
  motorway: 30,
  primary: 9,
  residential: 7.5,
  service: 5.5,
  footway: 2.4,
};

// lots: 'both' → generate house lots along both sides.  alias → used for addresses of unlabeled streets.
export const ROADS_PX = [
  // ---- structural roads --------------------------------------------------------------
  {
    id: 'autopista-1d',
    name: 'Autopista 1D',
    ref: '1D',
    highway: 'motorway',
    pts: [
      [483, -150],
      [483, 0],
      [500, 100],
      [520, 200],
      [540, 300],
      [556, 380],
      [569, 456],
      [580, 600],
    ],
    extendM: [900, 900],
  },
  {
    id: 'cam-vecinal',
    name: 'Cam. Vecinal',
    highway: 'primary',
    pts: [
      [945, -30],
      [945, 0],
      [900, 70],
      [850, 125],
      [815, 175],
      [780, 215],
      [745, 245],
      [718, 268],
      [700, 290],
      [670, 330],
      [655, 375],
      [640, 420],
      [625, 456],
      [618, 480],
    ],
    extendM: [900, 900],
  },
  {
    id: 'cto-vercelli',
    name: 'Cto. Vercelli',
    highway: 'residential',
    pts: [
      [800, 452],
      [860, 443],
      [950, 440],
      [1030, 436],
      [1100, 434],
      [1140, 442],
      [1200, 452],
    ],
    extendM: [300, 500],
  },

  // ---- inside the residence ----------------------------------------------------------
  {
    id: 'suenos-del-mar',
    name: 'Sueños del Mar',
    highway: 'residential',
    lots: 'both',
    pts: [
      [718, 266],
      [760, 247],
      [800, 240],
      [835, 244],
      [870, 256],
      [940, 272],
      [1030, 290],
      [1110, 284],
      [1169, 272],
    ],
  },
  {
    id: 'suenos-del-mar-ne',
    name: 'Sueños del Mar',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1192, 258],
      [1210, 242],
      [1240, 226],
      [1285, 203],
      [1325, 172],
      [1370, 148],
    ],
  },
  {
    id: 'suenos-del-mar-s',
    name: 'Sueños del Mar',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1188, 282],
      [1196, 318],
      [1214, 358],
      [1246, 392],
      [1290, 416],
      [1345, 430],
    ],
  },
  {
    id: 'arco-sur',
    alias: 'Privada Arco',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1132, 282],
      [1142, 320],
      [1170, 355],
      [1210, 385],
      [1262, 406],
    ],
  },
  {
    id: 'cronos',
    name: 'Cronos',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1030, 290],
      [1031, 255],
      [1038, 212],
      [1065, 170],
      [1105, 142],
      [1170, 112],
      [1240, 88],
      [1295, 68],
    ],
  },
  {
    id: 'atenea',
    name: 'Atenea',
    highway: 'residential',
    lots: 'both',
    pts: [
      [884, 260],
      [887, 300],
      [893, 340],
      [903, 375],
      [914, 400],
      [922, 440],
    ],
  },
  {
    id: 'privada-poniente',
    alias: 'Privada Poniente',
    highway: 'residential',
    lots: 'both',
    pts: [
      [826, 246],
      [818, 290],
      [813, 345],
      [820, 395],
      [832, 442],
    ],
  },
  {
    id: 'privada-central',
    alias: 'Privada Central',
    highway: 'residential',
    lots: 'both',
    pts: [
      [952, 274],
      [963, 320],
      [980, 365],
      [1000, 398],
      [1010, 440],
    ],
  },
  {
    id: 'privada-colinas',
    alias: 'Privada Colinas',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1028, 292],
      [1042, 335],
      [1070, 372],
      [1100, 398],
      [1125, 435],
    ],
  },
  {
    id: 'privada-oriente-1',
    alias: 'Privada Oriente 1',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1207, 150],
      [1220, 198],
      [1244, 255],
      [1262, 330],
      [1270, 380],
    ],
  },
  {
    id: 'privada-oriente-2',
    alias: 'Privada Oriente 2',
    highway: 'residential',
    lots: 'both',
    pts: [
      [1236, 178],
      [1262, 222],
      [1286, 282],
      [1302, 340],
      [1306, 390],
    ],
  },

  // ---- park paths --------------------------------------------------------------------
  {
    id: 'sendero-1',
    highway: 'footway',
    pts: [
      [945, 185],
      [975, 140],
      [1020, 95],
      [1075, 55],
      [1125, 20],
      [1140, -5],
    ],
  },
  {
    id: 'sendero-2',
    highway: 'footway',
    pts: [
      [975, 195],
      [1015, 150],
      [1070, 110],
      [1130, 70],
      [1180, 40],
    ],
  },
  {
    id: 'sendero-3',
    highway: 'footway',
    pts: [
      [1125, 5],
      [1150, 60],
      [1165, 110],
      [1175, 140],
    ],
  },

  // ---- context: Baja Malibú cluster (outside the residence) ----------------------------
  {
    id: 'papantla',
    name: 'Papantla',
    highway: 'residential',
    lots: 'both',
    pts: [
      [543, 106],
      [598, 100],
      [655, 96],
      [700, 92],
      [752, 90],
      [800, 88],
    ],
  },
  {
    id: 'pilapan',
    name: 'Pilapan',
    highway: 'residential',
    lots: 'both',
    pts: [
      [698, 92],
      [700, 68],
      [760, 58],
      [830, 52],
      [868, 56],
      [876, 92],
    ],
  },
  {
    id: 'petatlan',
    name: 'Petatlán',
    highway: 'residential',
    lots: 'both',
    pts: [
      [700, 128],
      [760, 122],
      [830, 118],
    ],
  },
  {
    id: 'tollan',
    name: 'Tollan',
    highway: 'residential',
    lots: 'both',
    pts: [
      [668, 96],
      [672, 150],
      [680, 200],
      [684, 232],
    ],
  },
  {
    id: 'prol-tula',
    name: 'Prol. Tula',
    highway: 'residential',
    lots: 'both',
    pts: [
      [604, 100],
      [608, 150],
      [618, 200],
      [626, 244],
    ],
  },
  {
    id: 'peten',
    name: 'Petén',
    highway: 'residential',
    lots: 'both',
    pts: [
      [790, 120],
      [796, 170],
      [800, 200],
    ],
  },
  {
    id: 'palenque',
    name: 'Palenque',
    highway: 'residential',
    lots: 'both',
    pts: [
      [630, 250],
      [660, 248],
      [700, 232],
      [740, 222],
      [790, 205],
    ],
  },

  // ---- context: blocks west of the toll road --------------------------------------------
  {
    id: 'mezcala',
    name: 'Mezcala',
    highway: 'residential',
    lots: 'both',
    pts: [
      [322, 252],
      [380, 208],
      [440, 168],
      [470, 142],
      [500, 125],
    ],
  },
  {
    id: 'uxmal',
    name: 'Uxmal',
    highway: 'residential',
    lots: 'both',
    pts: [
      [345, 200],
      [350, 280],
      [362, 360],
      [372, 456],
    ],
  },
  {
    id: 'mayapan',
    name: 'Av. Mayapan',
    highway: 'residential',
    lots: 'both',
    pts: [
      [395, 215],
      [404, 300],
      [414, 380],
      [424, 456],
    ],
  },
  {
    id: 'mitla',
    name: 'Av. Mitla',
    highway: 'residential',
    lots: 'both',
    pts: [
      [452, 176],
      [458, 260],
      [464, 360],
      [472, 456],
    ],
  },
  {
    id: 'miraflores',
    name: 'Av. Miraflores',
    highway: 'residential',
    lots: 'both',
    pts: [
      [470, 300],
      [500, 360],
      [525, 420],
      [545, 456],
    ],
  },
  {
    id: 'cruce-1',
    highway: 'residential',
    lots: 'both',
    pts: [
      [346, 388],
      [420, 368],
      [470, 352],
    ],
  },
  {
    id: 'cruce-2',
    highway: 'residential',
    lots: 'both',
    pts: [
      [322, 312],
      [400, 300],
      [460, 296],
    ],
  },
];

export const AREAS_PX = {
  // coast polyline (extended far beyond the screenshot so the horizon looks natural)
  coast: [
    [-4645, -16000], // extended (same direction) so the ocean reaches the horizon
    [-1045, -4000],
    [-145, -1000],
    [155, 0],
    [185, 100],
    [210, 200],
    [235, 300],
    [262, 456],
    [354, 1000],
    [864, 4000],
    [2904, 16000],
  ],
  beachWidthPx: 75,
  parks: [
    {
      id: 'parque-central',
      name: 'Parque Central',
      ring: [
        [925, 22],
        [985, 4],
        [1180, 4],
        [1205, 30],
        [1170, 95],
        [1110, 125],
        [1060, 160],
        [1020, 200],
        [960, 208],
        [938, 160],
        [925, 100],
      ],
    },
    {
      id: 'parque-norte',
      name: null,
      ring: [
        [498, -200],
        [930, -200],
        [925, 25],
        [870, 40],
        [700, 52],
        [560, 70],
        [540, 100],
        [520, 60],
      ],
    },
    {
      id: 'parque-sureste',
      name: null,
      ring: [
        [1225, 432],
        [1385, 425],
        [1385, 470],
        [1225, 470],
      ],
    },
  ],
};

// Points of interest (sample data — rename / move / delete freely in pois.geo.json).
export const POIS_PX = [
  {
    id: 'casa-club',
    name: 'Casa Club',
    name_en: 'Club House',
    kind: 'clubhouse',
    px: [1090, 248],
    desc: 'Salón de eventos, alberca y gimnasio.',
    desc_en: 'Event hall, pool and gym.',
  },
  {
    id: 'parque',
    name: 'Parque Central',
    name_en: 'Central Park',
    kind: 'park',
    px: [1070, 100],
    desc: 'Área verde con senderos y árboles.',
    desc_en: 'Green area with trails and trees.',
  },
  {
    id: 'juegos',
    name: 'Área de juegos',
    name_en: 'Playground',
    kind: 'playground',
    px: [985, 178],
    desc: 'Juegos infantiles y bancas.',
    desc_en: 'Kids playground and benches.',
  },
  {
    id: 'glorieta-poi',
    name: 'Glorieta Sueños del Mar',
    name_en: 'Sueños del Mar roundabout',
    kind: 'roundabout',
    px: [1181, 267],
    desc: 'Glorieta principal de la residencial.',
    desc_en: 'Main roundabout of the residence.',
  },
];

// Hand-placed buildings (reserved before the automatic lots are generated).
export const CUSTOM_BUILDINGS_PX = [
  {
    id: 'casa-club-edificio',
    name: 'Casa Club',
    amenity: 'clubhouse',
    px: [1090, 248],
    widthM: 34,
    depthM: 20,
    height: 7.5,
    levels: 2,
  },
];
