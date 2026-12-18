// Icon + color per POI kind (the `x:icon` property of pois.geo.json). Add your own kinds here.
const PATHS = {
  gate: (
    <>
      <path d="M4 21V7M20 21V7M4 11h16M4 15h16M2 21h20" />
    </>
  ),
  clubhouse: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />,
  park: (
    <>
      <circle cx="12" cy="9" r="6" />
      <path d="M12 15v7" />
    </>
  ),
  playground: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9.5h.01M15 9.5h.01" />
    </>
  ),
  roundabout: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
};

export function PoiIcon({ kind, size = 18 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[kind] ?? PATHS.pin}
    </svg>
  );
}
