import { semBackend } from '../comum.http';
import type { TreinosService } from './treinos.service';

export const treinosHttp = semBackend<TreinosService>('TreinosService');
