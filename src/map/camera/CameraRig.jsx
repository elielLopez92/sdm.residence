import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { MAP_CONFIG } from '../config.js';
import { useMapData } from '../data/index.js';
import { useAuthStore } from '../../auth/useAuthStore.js';
import { useAppStore } from '../../store/useAppStore.js';
import { cameraBus } from './cameraBus.js';
import { CameraController, createControllerOptions } from './CameraController.js';

/** Connects the framework-agnostic CameraController to the R3F render loop. */
export function CameraRig() {
  const data = useMapData();
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const gl = useThree((s) => s.gl);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);
  const viewMode = useAppStore((s) => s.viewMode);
  const authed = useAuthStore((s) => s.authed);

  const controller = useMemo(
    () => new CameraController(createControllerOptions(data, MAP_CONFIG)),
    [data],
  );

  useLayoutEffect(() => {
    controller.setViewport(size.width, size.height);
    controller.applyTo(camera, scene);
    invalidate();
  }, [controller, size.width, size.height, camera, scene, invalidate]);

  useEffect(() => {
    controller.setInvalidate(invalidate);
    cameraBus.api = controller;
    return () => {
      if (cameraBus.api === controller) cameraBus.api = null;
    };
  }, [controller, invalidate]);

  useEffect(() => {
    // Logged out = the camera is locked on the front view (no gestures at all).
    // Listeners live on the wrapper so gestures also work over the HTML icons.
    if (!authed) return undefined;
    const element = gl.domElement.parentElement ?? gl.domElement;
    return controller.attach(element, invalidate);
  }, [controller, gl, invalidate, authed]);

  useEffect(() => {
    controller.setMode(viewMode);
  }, [controller, viewMode]);

  useFrame((_, delta) => {
    const moving = controller.update(Math.min(delta, 0.05));
    controller.applyTo(camera, scene);
    if (moving) invalidate();
  });

  return null;
}
