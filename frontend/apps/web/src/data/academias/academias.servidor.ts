import { cache } from 'react';
import { servicos } from '../servicos';

/** Academia pelo slug, no servidor (dados estáveis: marca, regras, modalidades). */
export const academiaDoServidor = cache((slug: string) => servicos.academias.porSlug(slug));
