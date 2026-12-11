import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PixQr, modulosDoQr } from './index';

describe('PixQr', () => {
  it('é uma imagem com nome e o desenho depende do código', () => {
    render(<PixQr codigo="abc" />);
    expect(screen.getByRole('img', { name: 'QR Code do Pix' })).toBeInTheDocument();
    expect(modulosDoQr('abc')).toEqual(modulosDoQr('abc'));
    expect(modulosDoQr('abc')).not.toEqual(modulosDoQr('abd'));
    // canto do localizador sempre escuro
    expect(modulosDoQr('qualquer')[0]).toBe(true);
  });
});
