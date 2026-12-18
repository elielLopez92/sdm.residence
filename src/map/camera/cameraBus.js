/**
 * Tiny bridge between the 3D canvas (which owns the camera) and the DOM UI (buttons, compass).
 * `api` is the active CameraController while the map is mounted.
 */
export const cameraBus = {
  api: null,
};
