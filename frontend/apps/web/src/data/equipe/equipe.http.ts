import { semBackend } from '../comum.http';
import type { EquipeService } from './equipe.service';

export const equipeHttp = semBackend<EquipeService>('EquipeService');
