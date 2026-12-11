import { NextResponse, type NextRequest } from 'next/server';
import { areaInicial } from '@burpay/contracts';
import { servicos } from '@/data/servicos';
import { ehRotaPublica, resolverRequisicao, rotaDaAcademia } from '@/lib/endereco/endereco';
import { rotaAtual } from '@/lib/endereco/rotas-antigas';
import { lerSessao, NOME_COOKIE_SESSAO, segredoDaSessao } from '@/lib/sessao/cookie';

/**
 * Resolve a academia de cada requisição (ADR 0004) e manda quem não tem sessão
 * para o /sign-in da mesma academia (ADR 0014). Endereços antigos, em português,
 * vão com 308 para o novo (ADR 0020).
 */
export async function proxy(req: NextRequest) {
  const host = req.headers.get('host') ?? req.nextUrl.host;
  const enderecos = await servicos.academias.listarEnderecos();
  const r = resolverRequisicao(
    { host, caminho: req.nextUrl.pathname, busca: req.nextUrl.search },
    enderecos,
  );

  const reescrever = (caminho: string) => {
    const url = req.nextUrl.clone();
    url.pathname = caminho;
    return NextResponse.rewrite(url);
  };
  // Redireciona no mesmo host que o navegador usou (subdomínio ou domínio principal).
  const redirecionar = (caminho: string, status: 307 | 308 = 307) =>
    NextResponse.redirect(new URL(caminho, `${req.nextUrl.protocol}//${host}`), status);

  switch (r.tipo) {
    case 'plataforma':
      return NextResponse.next();
    case 'redirecionar':
      return NextResponse.redirect(r.url, r.status);
    case 'nao-encontrado':
      return reescrever(`/c/${encodeURIComponent(r.procurado)}`);
    case 'admin': {
      const nova = rotaAtual(r.rota, req.nextUrl.search);
      if (nova) return redirecionar(nova, 308);
      const interna = r.rota === '/' ? '/admin' : `/admin${r.rota}`;
      if (r.rota === '/sign-in') return reescrever(interna);
      const cookie = await lerSessao(req.cookies.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
      if (!cookie || cookie.academiaId !== null) return redirecionar('/sign-in');
      return reescrever(interna);
    }
    case 'academia': {
      const { endereco, rota } = r;
      // Rotas de desenvolvimento chamadas de dentro da academia (modo caminho leva o cookie).
      if (rota.startsWith('/api/')) return reescrever(rota);
      const nova = rotaAtual(rota, req.nextUrl.search);
      if (nova) return redirecionar(rotaDaAcademia(endereco, nova), 308);
      const interna = rota === '/' ? `/${endereco.slug}` : `/${endereco.slug}${rota}`;
      const seguir = () => (r.reescrever ? reescrever(interna) : NextResponse.next());
      if (ehRotaPublica(rota)) return seguir();

      const academiaId = enderecos.find((e) => e.slug === endereco.slug)?.academiaId;
      const cookie = await lerSessao(req.cookies.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
      if (!cookie || cookie.academiaId !== academiaId) {
        if (rota === '/') return redirecionar(rotaDaAcademia(endereco, '/welcome'));
        // Guarda o destino: depois de entrar, o aluno volta para onde ia (aviso, link de aula).
        const volta = encodeURIComponent(rota + req.nextUrl.search);
        return redirecionar(`${rotaDaAcademia(endereco, '/sign-in')}?next=${volta}`);
      }
      // O "/" é o início do aluno; os outros perfis abrem o próprio shell (ADR 0003).
      const area = areaInicial(cookie.perfilAtivo);
      if (rota === '/' && area !== '/') {
        return redirecionar(rotaDaAcademia(endereco, area));
      }
      return seguir();
    }
  }
}

export const config = {
  matcher: [
    '/((?!api/|_next/|serwist/|sw\\.js|favicon\\.ico|.*\\.(?:png|svg|ico|webp|jpg|woff2?)$).*)',
  ],
};
