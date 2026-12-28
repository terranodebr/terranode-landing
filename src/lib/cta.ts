import { TESTE } from "./planos";

/**
 * Sign-up page of the app, where every CTA on the site leads. The route is the
 * app's /cadastro (terranode-backend, frontend/app). The production host is inferred from
 * QA's (app.qa.terranode.com.br): confirm it before launch.
 */
export const CADASTRO = "https://app.terranode.com.br/cadastro";

/** Login of the app: its root route shows the login page and sends a signed-in user on to /home. Same inferred host. */
export const ENTRAR = "https://app.terranode.com.br/";

/** The blog page a sign-up link sits on. The scheme is described in AGENTS.md. */
export interface OrigemBlog {
  /** "artigo" on an article page, "indice" on /blog/. */
  medium: "artigo" | "indice";
  /** The article slug, or "indice" on /blog/. */
  campaign: string;
}

/** Where on the page the link sits. */
export type PosicaoCta = "corpo" | "convite" | "fechamento";

/** The sign-up URL, tagged when the link is on a blog page and bare everywhere else. */
export function linkCadastro(origem: OrigemBlog | undefined, content: PosicaoCta): string {
  if (!origem) return CADASTRO;
  const utm = new URLSearchParams({
    utm_source: "blog",
    utm_medium: origem.medium,
    utm_campaign: origem.campaign,
    utm_content: content,
  });
  return `${CADASTRO}?${utm}`;
}

/** The field app's page on Google Play, in Portuguese. Never the main CTA: see AGENTS.md. */
export const LOJA = "https://play.google.com/store/apps/details?id=br.com.terranode.field&hl=pt_BR";

/** Where a link to the store sits, outside the body of a blog article. */
export type PosicaoLoja =
  | "rodape_selo"
  | "rodape_link"
  | "aplicativo_hero"
  | "aplicativo_fechamento"
  | "home_app"
  | "home_faq";

/**
 * The store URL with its campaign in `referrer`, the parameter Google Play reads UTMs from.
 * In the body of an article it carries the article's UTMs, like the sign-up link; anywhere
 * else the source is "site" and the campaign is the position of the link.
 */
export function linkLoja(posicao: PosicaoLoja | "corpo", origem?: OrigemBlog): string {
  const utm = origem
    ? { utm_source: "blog", utm_medium: origem.medium, utm_campaign: origem.campaign, utm_content: posicao }
    : { utm_source: "site", utm_campaign: posicao };
  const url = new URL(LOJA);
  url.searchParams.set("referrer", new URLSearchParams(utm).toString());
  return url.href;
}

/** Length of the free trial, from TESTE in lib/planos.ts (/precos/). */
export const DIAS_DE_TESTE = TESTE.dias;
