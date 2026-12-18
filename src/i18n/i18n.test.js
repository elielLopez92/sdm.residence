import { describe, expect, it } from 'vitest';
import { DICTIONARIES, translate } from './index.js';

const flatten = (obj, prefix = '') =>
  Object.entries(obj).flatMap(([k, v]) =>
    typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );

describe('i18n', () => {
  it('has the same keys in every language', () => {
    expect(flatten(DICTIONARIES.en).sort()).toEqual(flatten(DICTIONARIES.es).sort());
  });

  it('translates and falls back to the key', () => {
    expect(translate('es', 'nav.club')).toBe('Casa Club');
    expect(translate('en', 'nav.club')).toBe('Club House');
    expect(translate('es', 'does.not.exist')).toBe('does.not.exist');
  });
});
