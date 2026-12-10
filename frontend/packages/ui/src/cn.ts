import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/** tailwind-merge com as escalas próprias do Design System (tipografia e cantos). */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [
        {
          text: [
            'scoreboard',
            'display',
            'title-1',
            'title-2',
            'title-3',
            'label',
            'body-lg',
            'body',
            'body-strong',
            'caption',
            'overline',
            'tab',
          ],
        },
      ],
      rounded: [{ rounded: ['card', 'ctl', 'day'] }],
    },
  },
});

/** Junta classes condicionais e resolve conflitos do Tailwind. */
export function cn(...entradas: ClassValue[]): string {
  return twMerge(clsx(entradas));
}
