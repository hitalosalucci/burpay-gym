import { semBackend } from '../comum.http';
import type { GestaoService } from './gestao.service';

export const gestaoHttp = semBackend<GestaoService>('GestaoService');
