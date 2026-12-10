import { fonte } from './config';
import { academiasHttp } from './academias/academias.http';
import { academiasMock } from './academias/academias.mock';
import { sessaoHttp } from './sessao/sessao.http';
import { sessaoMock } from './sessao/sessao.mock';
import type { AcademiasService } from './academias/academias.service';
import type { SessaoService } from './sessao/sessao.service';

/** Escolhe a implementação de cada recurso (ADR 0011). */
export const servicos: { academias: AcademiasService; sessao: SessaoService } = {
  academias: fonte.academias === 'http' ? academiasHttp : academiasMock,
  sessao: fonte.sessao === 'http' ? sessaoHttp : sessaoMock,
};
