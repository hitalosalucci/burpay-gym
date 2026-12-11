import { semBackend } from '../comum.http';
import type { EvolucaoService } from './evolucao.service';

export const evolucaoHttp = semBackend<EvolucaoService>('EvolucaoService');
