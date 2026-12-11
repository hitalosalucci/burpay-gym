import { fonte } from './config';
import { sobDemanda } from './sob-demanda';
import { contaHttp } from './conta/conta.http';
import { eventosHttp } from './eventos/eventos.http';
import { evolucaoHttp } from './evolucao/evolucao.http';
import type { ContaService } from './conta/conta.service';
import { equipeHttp } from './equipe/equipe.http';
import type { EquipeService } from './equipe/equipe.service';
import { gestaoHttp } from './gestao/gestao.http';
import type { GestaoService } from './gestao/gestao.service';
import { plataformaHttp } from './plataforma/plataforma.http';
import type { PlataformaService } from './plataforma/plataforma.service';
import type { EventosService } from './eventos/eventos.service';
import type { EvolucaoService } from './evolucao/evolucao.service';
import { academiasHttp } from './academias/academias.http';
import { agendaHttp } from './agenda/agenda.http';
import { avisosHttp } from './avisos/avisos.http';
import { cadastroHttp } from './cadastro/cadastro.http';
import { pagamentosHttp } from './pagamentos/pagamentos.http';
import { planosHttp } from './planos/planos.http';
import { sessaoHttp } from './sessao/sessao.http';
import { treinosHttp } from './treinos/treinos.http';
import type { AcademiasService } from './academias/academias.service';
import type { AgendaService } from './agenda/agenda.service';
import type { AvisosService } from './avisos/avisos.service';
import type { CadastroService } from './cadastro/cadastro.service';
import type { PagamentosService } from './pagamentos/pagamentos.service';
import type { PlanosService } from './planos/planos.service';
import type { SessaoService } from './sessao/sessao.service';
import type { TreinosService } from './treinos/treinos.service';

/**
 * Escolhe a implementação de cada recurso (ADR 0011). Os mocks (com as fixtures das academias)
 * carregam só quando o recurso é usado: a tela do aluno não baixa gestão, equipe e plataforma.
 */
export const servicos: {
  academias: AcademiasService;
  sessao: SessaoService;
  agenda: AgendaService;
  planos: PlanosService;
  pagamentos: PagamentosService;
  cadastro: CadastroService;
  treinos: TreinosService;
  avisos: AvisosService;
  evolucao: EvolucaoService;
  eventos: EventosService;
  conta: ContaService;
  equipe: EquipeService;
  gestao: GestaoService;
  plataforma: PlataformaService;
} = {
  academias:
    fonte.academias === 'http'
      ? academiasHttp
      : sobDemanda(() => import('./academias/academias.mock').then((m) => m.academiasMock)),
  sessao:
    fonte.sessao === 'http'
      ? sessaoHttp
      : sobDemanda(() => import('./sessao/sessao.mock').then((m) => m.sessaoMock)),
  agenda:
    fonte.agenda === 'http'
      ? agendaHttp
      : sobDemanda(() => import('./agenda/agenda.mock').then((m) => m.agendaMock)),
  planos:
    fonte.planos === 'http'
      ? planosHttp
      : sobDemanda(() => import('./planos/planos.mock').then((m) => m.planosMock)),
  pagamentos:
    fonte.pagamentos === 'http'
      ? pagamentosHttp
      : sobDemanda(() => import('./pagamentos/pagamentos.mock').then((m) => m.pagamentosMock)),
  cadastro:
    fonte.cadastro === 'http'
      ? cadastroHttp
      : sobDemanda(() => import('./cadastro/cadastro.mock').then((m) => m.cadastroMock)),
  treinos:
    fonte.treinos === 'http'
      ? treinosHttp
      : sobDemanda(() => import('./treinos/treinos.mock').then((m) => m.treinosMock)),
  avisos:
    fonte.avisos === 'http'
      ? avisosHttp
      : sobDemanda(() => import('./avisos/avisos.mock').then((m) => m.avisosMock)),
  evolucao:
    fonte.evolucao === 'http'
      ? evolucaoHttp
      : sobDemanda(() => import('./evolucao/evolucao.mock').then((m) => m.evolucaoMock)),
  eventos:
    fonte.eventos === 'http'
      ? eventosHttp
      : sobDemanda(() => import('./eventos/eventos.mock').then((m) => m.eventosMock)),
  conta:
    fonte.conta === 'http'
      ? contaHttp
      : sobDemanda(() => import('./conta/conta.mock').then((m) => m.contaMock)),
  equipe:
    fonte.equipe === 'http'
      ? equipeHttp
      : sobDemanda(() => import('./equipe/equipe.mock').then((m) => m.equipeMock)),
  gestao:
    fonte.gestao === 'http'
      ? gestaoHttp
      : sobDemanda(() => import('./gestao/gestao.mock').then((m) => m.gestaoMock)),
  plataforma:
    fonte.plataforma === 'http'
      ? plataformaHttp
      : sobDemanda(() => import('./plataforma/plataforma.mock').then((m) => m.plataformaMock)),
};
