import type { Academia, Aula, TreinoDaAula } from '@burpay/contracts';
import { diaISO, emDiaEHora, vespera } from '@burpay/contracts/regras';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { fixturesDa } from '../mock/aluno.mock';
import type { TreinosService } from './treinos.service';

/** O WOD de um dia sai na véspera, às 20:00. */
const HORA_DO_WOD = '20:00';
const publicado = (dia: string) =>
  agora().getTime() >= emDiaEHora(vespera(dia), HORA_DO_WOD).getTime();

const TEXTO_DA_MODALIDADE: Record<string, TreinoDaAula> = {
  mobilidade: {
    titulo: 'Mobilidade · quadril e ombro',
    texto: '40 min de mobilidade guiada e 20 de respiração.',
  },
  lpo: { titulo: 'LPO · técnica', texto: 'Arranco e arremesso com o coach, do PVC à barra.' },
  spinning: {
    titulo: 'Spinning · intervalado',
    texto: '45 min de bike com tiros de 30 s. Leve água.',
  },
  funcional: {
    titulo: 'Funcional · circuito',
    texto: 'Circuito de 8 estações, 3 voltas. Todos os níveis.',
  },
  pilates: { titulo: 'Pilates · solo', texto: 'Core, postura e respiração no colchonete.' },
};

/** Treino mostrado na folha da aula. */
export function treinoDaAulaMock(academia: Academia, aula: Aula): TreinoDaAula {
  const extra = TEXTO_DA_MODALIDADE[aula.modalidadeId];
  if (extra) return extra;
  const dia = diaISO(aula.inicio);
  const wod = fixturesDa(academia).treinos.find(
    (t) => t.data === dia && t.modalidadeId === aula.modalidadeId,
  );
  if (wod && publicado(dia)) {
    return { titulo: `WOD · ${wod.formato}`, texto: `${wod.titulo} · ${wod.detalhe}` };
  }
  return { titulo: 'WOD', texto: `Sai na véspera, às ${HORA_DO_WOD}.` };
}

export const treinosMock: TreinosService = {
  async doDia(ctx) {
    await atrasoSimulado();
    if (ctx.academia.tipo !== 'box') return null;
    const hoje = diaISO(agora());
    return fixturesDa(ctx.academia).treinos.find((t) => t.data === hoje) ?? null;
  },
  async ficha(ctx) {
    await atrasoSimulado();
    return fixturesDa(ctx.academia).ficha;
  },
};
