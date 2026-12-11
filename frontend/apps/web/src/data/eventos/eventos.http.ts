import { semBackend } from '../comum.http';
import type { EventosService } from './eventos.service';

export const eventosHttp = semBackend<EventosService>('EventosService');
