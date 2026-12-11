'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import type { z } from 'zod';
import { DadosCartao } from '@burpay/contracts';
import { Field } from '@burpay/ui';
import { mascaraCartao, mascaraValidade } from '@/lib/mascaras';

type Entrada = z.input<typeof DadosCartao>;

export interface FormularioDeCartaoProps {
  id: string;
  nomePadrao?: string;
  parcelas: number;
  aoEnviar: (cartao: DadosCartao) => Promise<void> | void;
}

/**
 * Dados do cartão. Com dados simulados, o número fica só na memória da tela; na fase 2 entra o
 * Checkout Bricks do Mercado Pago e o número nunca passa pelo app (ADR 0018).
 */
export function FormularioDeCartao({
  id,
  nomePadrao = '',
  parcelas,
  aoEnviar,
}: FormularioDeCartaoProps) {
  const form = useForm<Entrada, unknown, DadosCartao>({
    resolver: zodResolver(DadosCartao),
    defaultValues: { numero: '', validade: '', cvv: '', nome: nomePadrao.toUpperCase(), parcelas },
  });
  const e = form.formState.errors;
  return (
    <form
      id={id}
      noValidate
      onSubmit={form.handleSubmit((d) => aoEnviar({ ...d, parcelas }))}
      className="flex flex-col gap-3"
    >
      <Controller
        control={form.control}
        name="numero"
        render={({ field }) => (
          <Field
            rotulo="Número do cartão"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            value={mascaraCartao(field.value)}
            onChange={(ev) => field.onChange(ev.target.value.replace(/\D/g, ''))}
            onBlur={field.onBlur}
            erro={e.numero?.message}
          />
        )}
      />
      <div className="grid grid-cols-2 gap-2.5">
        <Controller
          control={form.control}
          name="validade"
          render={({ field }) => (
            <Field
              rotulo="Validade"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/AA"
              value={field.value}
              onChange={(ev) => field.onChange(mascaraValidade(ev.target.value))}
              onBlur={field.onBlur}
              erro={e.validade?.message}
            />
          )}
        />
        <Field
          rotulo="CVV"
          inputMode="numeric"
          autoComplete="cc-csc"
          maxLength={4}
          erro={e.cvv?.message}
          {...form.register('cvv')}
        />
      </div>
      <Field
        rotulo="Nome impresso"
        autoComplete="cc-name"
        autoCapitalize="characters"
        erro={e.nome?.message}
        {...form.register('nome')}
      />
    </form>
  );
}
