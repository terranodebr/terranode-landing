/** The waitlist form, where every CTA on the site leads. */
export const WAITLIST = "https://form.typeform.com/to/ZVQYTFV5";

/** The blog page a waitlist link sits on. The scheme is described in AGENTS.md. */
export interface OrigemBlog {
  /** "artigo" on an article page, "indice" on /blog/. */
  medium: "artigo" | "indice";
  /** The article slug, or "indice" on /blog/. */
  campaign: string;
}

/** Where on the page the link sits. */
export type PosicaoCta = "corpo" | "convite" | "fechamento" | "rodape";

/** The waitlist URL, tagged when the link is on a blog page and bare everywhere else. */
export function listaDeEspera(origem: OrigemBlog | undefined, content: PosicaoCta): string {
  if (!origem) return WAITLIST;
  const utm = new URLSearchParams({
    utm_source: "blog",
    utm_medium: origem.medium,
    utm_campaign: origem.campaign,
    utm_content: content,
  });
  return `${WAITLIST}?${utm}`;
}

/**
 * Sign-up page of the app, where the CTAs lead once TerraNode launches. The route is the
 * app's /cadastro (terranode-backend, frontend/app). The production host is inferred from
 * QA's (app.qa.terranode.com.br): confirm it before launch.
 */
export const CADASTRO = "https://app.terranode.com.br/cadastro";

/** Login of the app: its root route shows the login page and sends a signed-in user on to /home. Same inferred host. */
export const ENTRAR = "https://app.terranode.com.br/";

/** Length of the free trial. Keep in step with TESTE.dias in lib/planos.ts (/precos/). */
export const DIAS_DE_TESTE = 21;
