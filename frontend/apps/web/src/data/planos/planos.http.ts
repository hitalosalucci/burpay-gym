import { semBackend } from '../comum.http';
import type { PlanosService } from './planos.service';

export const planosHttp = semBackend<PlanosService>('PlanosService');
