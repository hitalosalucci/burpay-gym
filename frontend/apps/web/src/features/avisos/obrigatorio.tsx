'use client';

import { useState } from 'react';
import { CATEGORIAS_DE_AVISO, Modal, SeloDeAviso, useToast } from '@burpay/ui';
import { formatarHora, rotuloDoDia } from '@burpay/ui/formatos';
import { useAvisoObrigatorio, useConfirmarLeitura } from '@/data/avisos/avisos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { Mudancas, TextoDoAviso } from './conteudo';

/**
 * Aviso que pede confirmação de leitura: abre por cima do início até o aluno tocar "Li e entendi".
 * Depois, uma linha diz onde o aviso fica guardado.
 */
export function AvisoObrigatorio() {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const aviso = useAvisoObrigatorio();
  const confirmar = useConfirmarLeitura();
  const { mostrar } = useToast();
  const [confirmado, setConfirmado] = useState(false);

  return (
    <>
      {confirmado ? (
        <p
          role="status"
          className="m-0 rounded-ctl border border-solid border-border bg-surface px-3.5 py-2.5 text-[14px]"
        >
          Leitura confirmada. O aviso fica em{' '}
          <LinkAcademia href="/notices" className="font-semibold text-accent-ink">
            Avisos
          </LinkAcademia>
          .
        </p>
      ) : null}
      {aviso ? (
        <Modal
          aberto
          titulo={aviso.titulo.toUpperCase()}
          selo={<SeloDeAviso categoria={aviso.categoria} tamanho={18} />}
          faixa={CATEGORIAS_DE_AVISO[aviso.categoria].fundo}
          sobretitulo={`AVISO DA ${academia.marca.nomeCurto.toUpperCase()} · ${rotuloDoDia(aviso.publicadoEm, agora).toUpperCase()}, ${formatarHora(aviso.publicadoEm)}`}
          confirmar="LI E ENTENDI"
          nota={`A ${academia.marca.nomeCurto} pediu que você confirme a leitura.`}
          aoConfirmar={() =>
            confirmar.mutate(aviso.id, {
              onSuccess: () => setConfirmado(true),
              onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
            })
          }
        >
          <TextoDoAviso texto={aviso.texto} className="text-text-muted" />
          <Mudancas aviso={aviso} />
        </Modal>
      ) : null}
    </>
  );
}
