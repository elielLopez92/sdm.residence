/** Waterwheel animation: a short eased spin triggered by selecting the structure. */
export const SPIN_MS = 3000; // never longer than 3 seconds
export const SPIN_TURNS = 1.25;

const easeOutCubic = (k) => 1 - (1 - k) ** 3;

/** Rotation (radians) reached `elapsedMs` after the spin started. Starts fast, settles smoothly. */
export function spinAngle(elapsedMs) {
  const k = Math.min(1, Math.max(0, elapsedMs / SPIN_MS));
  return easeOutCubic(k) * SPIN_TURNS * Math.PI * 2;
}
