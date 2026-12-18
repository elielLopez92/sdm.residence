import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide } from 'three';
import { cameraBus } from '../camera/cameraBus.js';
import { noRaycast } from '../core/noRaycast.js';

/** Below this camera tilt (radians from straight-down) the sky is hidden: the 2D view has none. */
const MIN_POLAR_FOR_SKY = 0.45;

const vertexShader = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Direction-based gradient (cheap: one fragment pass, no textures):
//   horizon haze → mid blue → zenith, plus a few stars that fade in with `uStars` at night.
const fragmentShader = /* glsl */ `
  uniform vec3 uZenith;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform float uStars;
  varying vec3 vWorld;

  float hash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vWorld - cameraPosition);
    float e = max(dir.y, 0.0); // elevation above the horizon (0 … 1)

    vec3 color = mix(uHorizon, uMid, smoothstep(0.0, 0.2, e));
    color = mix(color, uZenith, smoothstep(0.1, 0.8, e));

    if (uStars > 0.01) {
      vec3 p = dir * 150.0;
      float star = step(0.9975, hash(floor(p))) * (1.0 - smoothstep(0.0, 0.42, length(fract(p) - 0.5)));
      color += vec3(star) * uStars * smoothstep(0.08, 0.45, e);
    }

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

/**
 * The sky: a huge inside-out sphere painted behind the map (drawn first, no depth, no fog).
 * It only exists in the 3D view; it hides itself while the camera looks (almost) straight down.
 * Colors come from the theme + weather through the uniforms (see skyModel.js).
 */
export function SkyDome({ uniforms }) {
  const material = useMemo(() => ({ uniforms, vertexShader, fragmentShader }), [uniforms]);

  const mesh = useRef(null);
  useFrame(() => {
    const polar = cameraBus.api?.view.polar;
    if (mesh.current) mesh.current.visible = polar === undefined || polar > MIN_POLAR_FOR_SKY;
  });

  return (
    <mesh ref={mesh} name="SkyDome" renderOrder={-1000} frustumCulled={false} raycast={noRaycast}>
      <sphereGeometry args={[15000, 24, 12]} />
      <shaderMaterial
        {...material}
        side={BackSide}
        depthWrite={false}
        depthTest={false}
        fog={false}
        toneMapped={false}
      />
    </mesh>
  );
}
