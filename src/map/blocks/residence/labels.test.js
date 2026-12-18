import { describe, expect, it } from 'vitest';
import { pointInPolygon } from '../../core/geometry.js';
import { mapData } from '../../data/index.js';
import { computeStreetLabels } from './labels.js';

describe('street labels', () => {
  const labels = computeStreetLabels(mapData);

  it('creates labels only for streets inside the residence', () => {
    expect(labels.length).toBeGreaterThan(0);
    for (const l of labels) expect(pointInPolygon(l.position, mapData.residence.ring)).toBe(true);
  });

  it('never prints text upside down', () => {
    for (const l of labels) expect(Math.cos(l.angle)).toBeGreaterThanOrEqual(-1e-9);
  });

  it('includes Sueños del Mar and Atenea', () => {
    const names = labels.map((l) => l.text);
    expect(names).toContain('Sueños del Mar');
    expect(names).toContain('Atenea');
  });
});
