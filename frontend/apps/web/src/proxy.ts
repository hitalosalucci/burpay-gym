import { NextResponse, type NextRequest } from 'next/server';
import { areaInicial } from '@burpay/contracts';
import { servicos } from '@/data/servicos';
import { ehRotaPublica, resolverRequisicao, rotaDaAcademia } from '@/lib/endereco/endereco';
import { lerSessao, NOME_COOKIE_SESSAO, segredoDaSessao } from '@/lib/sessao/cookie';

/**
 * Resolve a academia de cada requisição (ADR 0004) e manda quem não tem sessão
 * para o /entrar da mesma academia (ADR 0014).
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
  const redirecionar = (caminho: string) =>
    NextResponse.redirect(new URL(caminho, `${req.nextUrl.protocol}//${host}`), 307);

  switch (r.tipo) {
    case 'plataforma':
      return NextResponse.next();
    case 'redirecionar':
      return NextResponse.redirect(r.url, r.status);
    case 'nao-encontrado':
      return reescrever(`/c/${encodeURIComponent(r.procurado)}`);
    case 'admin': {
      const interna = r.rota === '/' ? '/admin' : `/admin${r.rota}`;
      if (r.rota === '/entrar') return reescrever(interna);
      const cookie = await lerSessao(req.cookies.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
      if (!cookie || cookie.academiaId !== null) return redirecionar('/entrar');
      return reescrever(interna);
    }
    case 'academia': {
      const { endereco, rota } = r;
      const interna = rota === '/' ? `/${endereco.slug}` : `/${endereco.slug}${rota}`;
      const seguir = () => (r.reescrever ? reescrever(interna) : NextResponse.next());
      if (ehRotaPublica(rota)) return seguir();

      const academiaId = enderecos.find((e) => e.slug === endereco.slug)?.academiaId;
      const cookie = await lerSessao(req.cookies.get(NOME_COOKIE_SESSAO)?.value, segredoDaSessao());
      if (!cookie || cookie.academiaId !== academiaId) {
        if (rota === '/') return redirecionar(rotaDaAcademia(endereco, '/boas-vindas'));
        // Guarda o destino: depois de entrar, o aluno volta para onde ia (aviso, link de aula).
        const volta = encodeURIComponent(rota + req.nextUrl.search);
        return redirecionar(`${rotaDaAcademia(endereco, '/entrar')}?volta=${volta}`);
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
