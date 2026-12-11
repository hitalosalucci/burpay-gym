import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BrandMark } from './index';

describe('BrandMark', () => {
  it('é decorativo e aplica as cores de outra academia quando recebe as variáveis', () => {
    const { container } = render(
      <BrandMark sigla="AM" variaveis={{ '--accent': 'var(--info)' }} />,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el).toHaveAttribute('aria-hidden', 'true');
    expect(el).toHaveTextContent('AM');
    expect(el.style.getPropertyValue('--accent')).toBe('var(--info)');
  });
});
