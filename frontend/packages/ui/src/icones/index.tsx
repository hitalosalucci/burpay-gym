import type { SVGProps } from 'react';

/**
 * Ícones do Burpay Gym (ADR 0008): traço de 2 px em grade 24 × 24, pontas retas, sem preenchimento,
 * cor `currentColor`. Os desenhos saem do protótipo (docs/design/prototipo). Nunca emoji.
 *
 * Sem `rotulo`, o ícone é decorativo (`aria-hidden`). Ícone sozinho, sem texto ao lado, precisa de rótulo.
 */
export interface IconeProps extends Omit<SVGProps<SVGSVGElement>, 'children'> {
  /** Lado em px. Padrão 24. */
  tamanho?: number;
  /** Espessura do traço. Padrão 2. */
  espessura?: number;
  /** Nome acessível, quando o ícone está sozinho. */
  rotulo?: string;
}

export type Icone = ((props: IconeProps) => React.JSX.Element) & { displayName?: string };

function criar(nome: string, d: string): Icone {
  const Componente = ({ tamanho = 24, espessura = 2, rotulo, ...resto }: IconeProps) => (
    <svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={espessura}
      focusable="false"
      {...(rotulo ? { role: 'img', 'aria-label': rotulo } : { 'aria-hidden': true })}
      {...resto}
    >
      <path d={d} />
    </svg>
  );
  Componente.displayName = `Icone${nome}`;
  return Componente;
}

/** Desenhos, por nome. Útil para listas de ícones (legendas, Storybook). */
export const DESENHOS = {
  // navegação
  Inicio: 'M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z',
  Agenda: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4',
  AgendaMes: 'M4 6h16v15H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M16 14h.01M8 17h2',
  Treino: 'M2 12h20M5 8v8M8 6v12M16 6v12M19 8v8',
  Evolucao: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  Pessoa: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  PessoaMais: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0M19 8v6M16 11h6',
  Pessoas:
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M18 14a6 6 0 0 1 4 6',
  Equipe:
    'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M17 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3',
  Voltar: 'M15 6l-6 6 6 6',
  Avancar: 'M9 6l6 6-6 6',
  SetaDireita: 'M5 12h14M13 6l6 6-6 6',
  Fechar: 'M6 6l12 12M18 6L6 18',
  Mais: 'M12 5v14M5 12h14',
  Menos: 'M5 12h14',
  Reticencias: 'M5 12h.01M12 12h.01M19 12h.01',
  Arrastar: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
  Busca: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM21 21l-4.5-4.5',
  // agenda e check-in
  Check: 'M5 12l5 5L20 7',
  CheckCirculo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12l3 3 5-6',
  Relogio: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  Ampulheta: 'M6 3h12M6 21h12M7 3c0 6 10 6 10 9s-10 3-10 9M17 3c0 6-10 6-10 9',
  Chama: 'M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.3 2 1.5 3 2.5 3 0-3-1-5.5.5-8.5z',
  /** "Tem aula" no seletor de dias: barra com anilhas, menor que o ícone de Treino. */
  TemAula: 'M3 12h18M6 9v6M8.5 7.5v9M15.5 7.5v9M18 9v6',
  Halter: 'M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12',
  Traco: 'M9 12h6',
  Encerrada: 'M8 12h8',
  MenosCirculo: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM8 12h8',
  // avisos e situação
  Sino: 'M12 4a6 6 0 0 1 6 6v4l2 3H4l2-3v-4a6 6 0 0 1 6-6zM10 20h4',
  Megafone: 'M3 10v4h4l7 4V6L7 10zM17 9a4 4 0 0 1 0 6',
  Alerta: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  Info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8h.01M11 12h1v5h1',
  Ajuda:
    'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01',
  Estrela: 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z',
  Cadeado: 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4',
  // dinheiro
  Cartao: 'M3 7h18v10H3zM3 11h18M7 15h3',
  Carteira: 'M3 7h18v12H3zM16 13h2M3 7l3-3h12l3 3',
  Qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2',
  // objetos de box (estados vazios)
  Anilha: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  Kettlebell: 'M9 9V7a3 3 0 0 1 6 0v2M12 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12z',
  Cone: 'M12 3l6 17H6zM8.7 12h6.6M7.4 16h9.2M4 20h16',
  SemSinal:
    'M3 3l18 18M8.5 12.5a5 5 0 0 1 4-1.5M5 9a10 10 0 0 1 4-2.3M16.5 9.6A10 10 0 0 1 19 11M12 18h.01',
  // diversos
  Escudo: 'M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z',
  Celular: 'M7 2h10v20H7zM11 18h2',
  Desktop: 'M3 4h18v12H3zM8 20h8M12 16v4',
  Trocar: 'M7 7h13l-3-3M17 17H4l3 3',
  Compartilhar: 'M12 16V4M7 9l5-5 5 5M4 20h16',
  CompartilharIos: 'M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1',
  Copiar: 'M8 8h12v12H8zM4 16V4h12',
  Play: 'M7 4l13 8-13 8z',
  Grafico: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  Lapis: 'M4 20h4l11-11-4-4L4 16zM13.5 6.5l4 4',
  Sol: 'M12 4v2M12 18v2M4 12h2M18 12h2M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
} as const;

export type NomeIcone = keyof typeof DESENHOS;

export const Inicio = criar('Inicio', DESENHOS.Inicio);
export const Agenda = criar('Agenda', DESENHOS.Agenda);
export const AgendaMes = criar('AgendaMes', DESENHOS.AgendaMes);
export const Treino = criar('Treino', DESENHOS.Treino);
export const Evolucao = criar('Evolucao', DESENHOS.Evolucao);
export const Pessoa = criar('Pessoa', DESENHOS.Pessoa);
export const PessoaMais = criar('PessoaMais', DESENHOS.PessoaMais);
export const Pessoas = criar('Pessoas', DESENHOS.Pessoas);
export const Equipe = criar('Equipe', DESENHOS.Equipe);
export const Voltar = criar('Voltar', DESENHOS.Voltar);
export const Avancar = criar('Avancar', DESENHOS.Avancar);
export const SetaDireita = criar('SetaDireita', DESENHOS.SetaDireita);
export const Fechar = criar('Fechar', DESENHOS.Fechar);
export const Mais = criar('Mais', DESENHOS.Mais);
export const Menos = criar('Menos', DESENHOS.Menos);
export const Reticencias = criar('Reticencias', DESENHOS.Reticencias);
export const Arrastar = criar('Arrastar', DESENHOS.Arrastar);
export const Busca = criar('Busca', DESENHOS.Busca);
export const Check = criar('Check', DESENHOS.Check);
export const CheckCirculo = criar('CheckCirculo', DESENHOS.CheckCirculo);
export const Relogio = criar('Relogio', DESENHOS.Relogio);
export const Ampulheta = criar('Ampulheta', DESENHOS.Ampulheta);
export const Chama = criar('Chama', DESENHOS.Chama);
export const TemAula = criar('TemAula', DESENHOS.TemAula);
export const Halter = criar('Halter', DESENHOS.Halter);
export const Traco = criar('Traco', DESENHOS.Traco);
export const Encerrada = criar('Encerrada', DESENHOS.Encerrada);
export const MenosCirculo = criar('MenosCirculo', DESENHOS.MenosCirculo);
export const Sino = criar('Sino', DESENHOS.Sino);
export const Megafone = criar('Megafone', DESENHOS.Megafone);
export const Alerta = criar('Alerta', DESENHOS.Alerta);
export const Info = criar('Info', DESENHOS.Info);
export const Ajuda = criar('Ajuda', DESENHOS.Ajuda);
export const Estrela = criar('Estrela', DESENHOS.Estrela);
export const Cadeado = criar('Cadeado', DESENHOS.Cadeado);
export const Cartao = criar('Cartao', DESENHOS.Cartao);
export const Carteira = criar('Carteira', DESENHOS.Carteira);
export const Qr = criar('Qr', DESENHOS.Qr);
export const Anilha = criar('Anilha', DESENHOS.Anilha);
export const Kettlebell = criar('Kettlebell', DESENHOS.Kettlebell);
export const Cone = criar('Cone', DESENHOS.Cone);
export const SemSinal = criar('SemSinal', DESENHOS.SemSinal);
export const Escudo = criar('Escudo', DESENHOS.Escudo);
export const Celular = criar('Celular', DESENHOS.Celular);
export const Desktop = criar('Desktop', DESENHOS.Desktop);
export const Trocar = criar('Trocar', DESENHOS.Trocar);
export const Compartilhar = criar('Compartilhar', DESENHOS.Compartilhar);
export const CompartilharIos = criar('CompartilharIos', DESENHOS.CompartilharIos);
export const Copiar = criar('Copiar', DESENHOS.Copiar);
export const Play = criar('Play', DESENHOS.Play);
export const Grafico = criar('Grafico', DESENHOS.Grafico);
export const Lapis = criar('Lapis', DESENHOS.Lapis);
export const Sol = criar('Sol', DESENHOS.Sol);

/** Ícone a partir do nome (para dados que guardam o nome, como categorias de aviso). */
export function IconePorNome({ nome, ...props }: IconeProps & { nome: NomeIcone }) {
  const Componente = TODOS[nome];
  return <Componente {...props} />;
}

const TODOS: Record<NomeIcone, Icone> = {
  Inicio,
  Agenda,
  AgendaMes,
  Treino,
  Evolucao,
  Pessoa,
  PessoaMais,
  Pessoas,
  Equipe,
  Voltar,
  Avancar,
  SetaDireita,
  Fechar,
  Mais,
  Menos,
  Reticencias,
  Arrastar,
  Busca,
  Check,
  CheckCirculo,
  Relogio,
  Ampulheta,
  Chama,
  TemAula,
  Halter,
  Traco,
  Encerrada,
  MenosCirculo,
  Sino,
  Megafone,
  Alerta,
  Info,
  Ajuda,
  Estrela,
  Cadeado,
  Cartao,
  Carteira,
  Qr,
  Anilha,
  Kettlebell,
  Cone,
  SemSinal,
  Escudo,
  Celular,
  Desktop,
  Trocar,
  Compartilhar,
  CompartilharIos,
  Copiar,
  Play,
  Grafico,
  Lapis,
  Sol,
};
