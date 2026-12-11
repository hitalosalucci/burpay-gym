import { semBackend } from '../comum.http';
import type { PlataformaService } from './plataforma.service';

export const plataformaHttp = semBackend<PlataformaService>('PlataformaService');
