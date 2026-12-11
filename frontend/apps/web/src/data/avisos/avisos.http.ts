import { semBackend } from '../comum.http';
import type { AvisosService } from './avisos.service';

export const avisosHttp = semBackend<AvisosService>('AvisosService');
