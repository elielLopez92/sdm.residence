import { Canvas } from '@react-three/fiber';
import { CameraRig } from './camera/CameraRig.jsx';
import { MapScene } from './MapScene.jsx';
import { MapEnvironment } from './materials/MapEnvironment.jsx';
import { MapThemeProvider } from './materials/MapTheme.jsx';
import { InfoPanel } from './ui/InfoPanel.jsx';
import { MapControls } from './ui/MapControls.jsx';
import { useAppStore } from '../store/useAppStore.js';
import './ui/map.css';

/**
 * The 3D map. `active={false}` pauses rendering (the map stays mounted while the user visits
 * other tabs, so coming back is instant and the camera is preserved).
 */
export function MapView({ active = true }) {
  const clearSelection = useAppStore((s) => s.clearSelection);
  return (
    <div className="map-view">
      <Canvas
        className="map-view__canvas"
        // "demand": frames are rendered only when something changes → low battery / CPU use
        frameloop={active ? 'demand' : 'never'}
        dpr={[1, 2]}
        // flat = no tone mapping → palette colors are shown exactly as defined
        flat
        camera={{ fov: 45, near: 1, far: 24000, position: [0, 300, 300] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        onPointerMissed={clearSelection}
      >
        <MapThemeProvider>
          <MapEnvironment />
          <CameraRig />
          <MapScene />
        </MapThemeProvider>
      </Canvas>
      <MapControls />
      <InfoPanel />
    </div>
  );
}
