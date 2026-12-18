import { pointAtLength, pointInPolygon, polylineLength } from '../../core/geometry.js';

const CHAR_WIDTH = 1.9; // meters per character at the 3 m label height (approximate)

/**
 * Street labels: only roads whose midpoint is INSIDE the residence get one.
 * Pure function → { id, text, position: [x, z], angle } (angle = reading direction, radians).
 */
export function computeStreetLabels(data) {
  const labels = [];
  for (const road of data.roads) {
    if (!road.name || road.closed || road.kind === 'motorway' || road.kind === 'footway') continue;
    const length = polylineLength(road.points);
    if (length < road.name.length * CHAR_WIDTH * 0.8) continue;
    const { point, tangent } = pointAtLength(road.points, length / 2);
    if (!pointInPolygon(point, data.residence.ring)) continue;
    let angle = Math.atan2(tangent[1], tangent[0]);
    // keep the text readable (never upside down for the default north-up camera)
    if (Math.cos(angle) < 0) angle += Math.PI;
    labels.push({ id: road.id, text: road.name, position: point, angle });
  }
  return labels;
}
