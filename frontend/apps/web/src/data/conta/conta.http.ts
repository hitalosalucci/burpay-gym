import { semBackend } from '../comum.http';
import type { ContaService } from './conta.service';

export const contaHttp = semBackend<ContaService>('ContaService');
