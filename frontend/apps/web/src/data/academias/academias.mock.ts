import { AcademiaPublica, type Academia } from '@burpay/contracts';
import { academias } from '@burpay/mocks';
import { atrasoSimulado } from '../mock/infra.mock';
import type { AcademiasService } from './academias.service';

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export const academiasMock: AcademiasService = {
  async listarEnderecos() {
    return academias.map((a) => ({ ...a.endereco, academiaId: a.id }));
  },
  async porSlug(slug) {
    await atrasoSimulado();
    return academias.find((a) => a.endereco.slug === slug) ?? null;
  },
  async porId(id) {
    await atrasoSimulado();
    return academias.find((a) => a.id === id) ?? null;
  },
  async buscar(termo) {
    await atrasoSimulado();
    const t = semAcento(termo.trim());
    if (t.length < 2) return [];
    return academias
      .filter(
        (a: Academia) =>
          a.endereco.codigo.toLowerCase() === t ||
          semAcento(a.marca.nome).includes(t) ||
          semAcento(a.marca.cidade).includes(t),
      )
      .map((a) => AcademiaPublica.parse(a));
  },
};
