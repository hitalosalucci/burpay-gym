import { describe, expect, it } from 'vitest';
import { sentidoDoDeslize } from './gestos';

describe('sentidoDoDeslize', () => {
  it('reconhece deslize horizontal claro', () => {
    expect(sentidoDoDeslize(-120, 10)).toBe('esquerda');
    expect(sentidoDoDeslize(90, -20)).toBe('direita');
  });

  it('ignora toque curto e rolagem vertical', () => {
    expect(sentidoDoDeslize(-30, 0)).toBeNull();
    expect(sentidoDoDeslize(-100, 90)).toBeNull();
  });
});
