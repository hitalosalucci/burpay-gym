import { fonte } from './config';
import { contaHttp } from './conta/conta.http';
import { contaMock } from './conta/conta.mock';
import { eventosHttp } from './eventos/eventos.http';
import { eventosMock } from './eventos/eventos.mock';
import { evolucaoHttp } from './evolucao/evolucao.http';
import { evolucaoMock } from './evolucao/evolucao.mock';
import type { ContaService } from './conta/conta.service';
import { equipeHttp } from './equipe/equipe.http';
import { equipeMock } from './equipe/equipe.mock';
import type { EquipeService } from './equipe/equipe.service';
import { gestaoHttp } from './gestao/gestao.http';
import { gestaoMock } from './gestao/gestao.mock';
import type { GestaoService } from './gestao/gestao.service';
import { plataformaHttp } from './plataforma/plataforma.http';
import { plataformaMock } from './plataforma/plataforma.mock';
import type { PlataformaService } from './plataforma/plataforma.service';
import type { EventosService } from './eventos/eventos.service';
import type { EvolucaoService } from './evolucao/evolucao.service';
import { academiasHttp } from './academias/academias.http';
import { academiasMock } from './academias/academias.mock';
import { agendaHttp } from './agenda/agenda.http';
import { agendaMock } from './agenda/agenda.mock';
import { avisosHttp } from './avisos/avisos.http';
import { avisosMock } from './avisos/avisos.mock';
import { cadastroHttp } from './cadastro/cadastro.http';
import { cadastroMock } from './cadastro/cadastro.mock';
import { pagamentosHttp } from './pagamentos/pagamentos.http';
import { pagamentosMock } from './pagamentos/pagamentos.mock';
import { planosHttp } from './planos/planos.http';
import { planosMock } from './planos/planos.mock';
import { sessaoHttp } from './sessao/sessao.http';
import { sessaoMock } from './sessao/sessao.mock';
import { treinosHttp } from './treinos/treinos.http';
import { treinosMock } from './treinos/treinos.mock';
import type { AcademiasService } from './academias/academias.service';
import type { AgendaService } from './agenda/agenda.service';
import type { AvisosService } from './avisos/avisos.service';
import type { CadastroService } from './cadastro/cadastro.service';
import type { PagamentosService } from './pagamentos/pagamentos.service';
import type { PlanosService } from './planos/planos.service';
import type { SessaoService } from './sessao/sessao.service';
import type { TreinosService } from './treinos/treinos.service';

/** Escolhe a implementação de cada recurso (ADR 0011). */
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
  academias: fonte.academias === 'http' ? academiasHttp : academiasMock,
  sessao: fonte.sessao === 'http' ? sessaoHttp : sessaoMock,
  agenda: fonte.agenda === 'http' ? agendaHttp : agendaMock,
  planos: fonte.planos === 'http' ? planosHttp : planosMock,
  pagamentos: fonte.pagamentos === 'http' ? pagamentosHttp : pagamentosMock,
  cadastro: fonte.cadastro === 'http' ? cadastroHttp : cadastroMock,
  treinos: fonte.treinos === 'http' ? treinosHttp : treinosMock,
  avisos: fonte.avisos === 'http' ? avisosHttp : avisosMock,
  evolucao: fonte.evolucao === 'http' ? evolucaoHttp : evolucaoMock,
  eventos: fonte.eventos === 'http' ? eventosHttp : eventosMock,
  conta: fonte.conta === 'http' ? contaHttp : contaMock,
  equipe: fonte.equipe === 'http' ? equipeHttp : equipeMock,
  gestao: fonte.gestao === 'http' ? gestaoHttp : gestaoMock,
  plataforma: fonte.plataforma === 'http' ? plataformaHttp : plataformaMock,
};
