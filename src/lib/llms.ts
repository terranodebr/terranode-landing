import { asset } from "./asset";
import { autorDe, dataPorExtenso, getArtigos, type Artigo } from "./blog";
import { getComparativos, type Comparativo } from "./comparativos";
import { EMPRESA } from "./empresa";
import { gruposDeFormatos } from "./formatos";
import { faqHome } from "./home";
import { CADASTRO, LOJA } from "./cta";
import { TESTE } from "./planos";
import { numeros } from "./numeros";
import { getRecursos, type Recurso } from "./recursos";
import { getSolucoes, type Solucao } from "./solucoes";

// /llms.txt and /llms-full.txt (https://llmstxt.org): the site in plain markdown, for language
// models and the assistants that browse for them. Both are built from the same collections as
// the pages, through the same draft filters, so a page appears here exactly when it is live.
// Only the summary below is written by hand: every claim in it already appears on the site.

const SITE = import.meta.env.SITE ?? "https://terranode.com.br";

/** Absolute URL of a path on this site, under the build's base (PR previews included). */
export const url = (path: string) => new URL(asset(path), SITE).href;

/** Pages that exist only in some branches. Listed once the page file is in the build. */
const paginas = import.meta.glob("../pages/*.astro");
const temPagina = (nome: string) => `../pages/${nome}.astro` in paginas;

/** The product manual, a separate site. */
const DOCS = [
  { titulo: "Documentação do TerraNode", href: "https://docs.terranode.com.br/", texto: "Manual do painel web e do aplicativo de campo." },
  { titulo: "Instalar e entrar", href: "https://docs.terranode.com.br/app/" },
  { titulo: "Coletar no campo", href: "https://docs.terranode.com.br/app/coleta/" },
  { titulo: "Enviar dados", href: "https://docs.terranode.com.br/app/enviar-dados/" },
  { titulo: "Projetos e pacotes no celular", href: "https://docs.terranode.com.br/app/projetos/" },
  { titulo: "Catálogos e fontes de dados", href: "https://docs.terranode.com.br/catalogos/" },
  { titulo: "Catálogos públicos e dados públicos", href: "https://docs.terranode.com.br/catalogos/dados-publicos/" },
  { titulo: "Estilos e legenda", href: "https://docs.terranode.com.br/catalogos/estilos/" },
  { titulo: "Importar dados", href: "https://docs.terranode.com.br/catalogos/importar-dados/" },
];

const link = (titulo: string, href: string, texto?: string) =>
  `- [${titulo}](${href})${texto ? `: ${texto}` : ""}`;

/** A sentence list in Portuguese: "a, b e c". */
const lista = (itens: string[]) =>
  itens.length < 2 ? itens.join("") : `${itens.slice(0, -1).join(", ")} e ${itens.at(-1)}`;

interface Conteudo {
  solucoes: Solucao[];
  recursos: Recurso[];
  comparativos: Comparativo[];
  artigos: Artigo[];
}

async function conteudo(): Promise<Conteudo> {
  const [solucoes, recursos, comparativos, artigos] = await Promise.all([
    getSolucoes(), getRecursos(), getComparativos(), getArtigos(),
  ]);
  return { solucoes, recursos, comparativos, artigos };
}

/**
 * The opening of both files: what TerraNode is, in the site's own words.
 * The beta paragraph follows the home FAQ; change both when the product launches.
 */
function resumo({ solucoes }: Conteudo): string {
  const [offline, precisao, exportacao] = numeros;
  const setores = solucoes.map((s) => s.data.setor.toLowerCase());
  // "dados vetoriais (Shapefile, …), raster (GeoTIFF, …) e tabulares (CSV, …)"
  const formatos = lista(gruposDeFormatos.map((g) => `${g.nome.toLowerCase()} (${lista(g.formatos.map((f) => f.nome))})`));
  return `# TerraNode

> TerraNode é uma plataforma brasileira de coleta de dados geoespaciais em campo. O aplicativo funciona 100% offline, se integra ao ArcGIS Online e ao ArcGIS Enterprise, criptografa os dados no aparelho e no servidor e guarda tudo no Brasil. Os formulários podem ser montados à mão ou gerados por IA a partir de uma descrição do levantamento.

A TerraNode é uma empresa de ${EMPRESA.endereco.cidade} (${EMPRESA.endereco.uf}). Produto e atendimento são em português, e o preço é em reais. Qualquer equipe pode criar a conta e usar o TerraNode por ${TESTE.dias} dias com os recursos do plano ${TESTE.nomeDoPlano}, sem pagar, em ${CADASTRO}. O aplicativo de campo para Android está no Google Play: ${LOJA}

Fatos principais:

- Fluxo em quatro passos: montar o formulário no painel web, montar o time (perfis de coletor, revisor e gestor), coletar em campo pelo aplicativo e revisar e validar cada ponto antes de exportar.
- ${offline.valor} ${offline.texto}: formulários, fotos, áudios e geometrias ficam no aparelho, criptografados, e sincronizam quando a conexão volta.
- ${precisao.valor} ${precisao.texto}.
- ArcGIS Online e Enterprise: conexão por OAuth ou chave de API; camadas, tabelas e Image Services chegam ao catálogo com a simbologia. O TerraNode só lê do portal e não altera nada no ArcGIS.
- Catálogos: importação de ${formatos}, com estilo aplicado uma vez e herdado por todos os projetos de campo.
- ${exportacao.valor} ${exportacao.texto}. Os dados pertencem à organização e podem ser exportados a qualquer momento.${setores.length ? `\n- Setores atendidos: ${lista(setores)}.` : ""}
- Contato: ${EMPRESA.email}. LinkedIn: ${EMPRESA.linkedin}. YouTube: ${EMPRESA.youtube}`;
}

/** /llms.txt: the summary and an annotated map of the site. */
export async function llmsTxt(): Promise<string> {
  const c = await conteudo();
  const s: string[] = [resumo(c)];

  const produto = [
    link("Página inicial", url("/"), "visão geral do produto, os quatro passos da coleta, segurança e perguntas frequentes"),
    ...c.recursos.map((r) => link(r.data.recurso, url(`/recursos/${r.id}/`), r.data.description)),
  ];
  if (temPagina("precos")) produto.push(link("Preços", url("/precos/"), "planos e calculadora de preço por coletor, em reais"));
  s.push(`## Produto\n\n${produto.join("\n")}`);

  if (c.solucoes.length) {
    s.push(`## Soluções por setor\n\n${[
      link("Todas as soluções", url("/solucoes/"), "índice dos setores"),
      ...c.solucoes.map((p) => link(p.data.setor, url(`/solucoes/${p.id}/`), p.data.description)),
    ].join("\n")}`);
  }

  if (c.comparativos.length) {
    s.push(`## Comparativos\n\n${c.comparativos
      .map((p) => link(`TerraNode e ${p.data.concorrente}`, url(`/comparativos/${p.id}/`), p.data.description))
      .join("\n")}`);
  }

  s.push(`## Documentação\n\n${DOCS.map((d) => link(d.titulo, d.href, d.texto)).join("\n")}`);

  if (c.artigos.length) {
    s.push(`## Blog\n\n${c.artigos
      .map((a) => link(a.data.h1, url(`/blog/${a.id}/`), a.data.description))
      .join("\n")}`);
  }

  s.push(`## Empresa\n\n${link("Sobre a TerraNode", url("/sobre/"), "missão, valores e sócios fundadores")}`);

  const opcional = [
    link("Conteúdo completo em texto", url("/llms-full.txt"), "todas as páginas acima, num único arquivo markdown"),
  ];
  if (c.artigos.length) opcional.push(link("Feed RSS do blog", url("/blog/rss.xml")));
  if (temPagina("termos")) opcional.push(link("Termos de Uso", url("/termos/")));
  if (temPagina("privacidade")) opcional.push(link("Política de Privacidade", url("/privacidade/")));
  s.push(`## Optional\n\n${opcional.join("\n")}`);

  return `${s.join("\n\n")}\n`;
}

/* ---------- /llms-full.txt ---------- */

/** One markdown table cell: no pipes or line breaks. */
const celula = (t: string) => t.replace(/\|/g, "\\|").replace(/\s*\n\s*/g, " ");

/**
 * A markdown body as a reader outside the site needs it: HTML comments (the blog's
 * placement markers) removed, images reduced to their alt text, and site paths made absolute.
 */
function corpo(md: string | undefined): string {
  if (!md) return "";
  return md
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, (_, alt) => (alt ? `[Imagem: ${alt}]` : ""))
    .replace(/\]\((\/[^)]*)\)/g, (_, path) => `](${url(path)})`)
    // The page title is an H2 here, so the body's own headings move down a level.
    .replace(/^(#{1,5}) /gm, "#$1 ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const faq = (titulo: string, itens: { q: string; a: string }[]) =>
  `### ${titulo}\n\n${itens.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}`;

/** Header shared by every page: title, URL, and the hero. */
const cabecalho = (h1: string, href: string, subtitulo: string) =>
  `## ${h1}\n\nURL: ${href}\n\n${subtitulo}`;

function paginaRecurso({ id, data: d, body }: Recurso): string {
  const partes = [cabecalho(d.h1, url(`/recursos/${id}/`), d.subtitulo)];
  if (d.destaque) partes.push(`### ${d.destaque.titulo}\n\n${d.destaque.texto}${d.destaque.nota ? `\n\n${d.destaque.nota}` : ""}`);
  for (const sec of d.secoes) {
    partes.push(`### ${sec.titulo}\n\n${sec.itens.map((i) => `- **${i.titulo}** ${i.texto}`).join("\n")}${sec.nota ? `\n\n${sec.nota}` : ""}`);
  }
  if (d.complemento) partes.push(`### ${d.complemento.titulo}\n\n${d.complemento.texto}`);
  const texto = corpo(body);
  if (texto) partes.push(texto);
  partes.push(`### ${d.fechamento.titulo}\n\n${d.fechamento.texto}`);
  return partes.join("\n\n");
}

function paginaSolucao({ id, data: d, body }: Solucao): string {
  const partes = [cabecalho(d.h1, url(`/solucoes/${id}/`), d.subtitulo)];
  partes.push(`### ${d.doresTitulo}\n\n${d.dores.map((x) => `- **${x.titulo}** ${x.texto}`).join("\n")}`);
  const texto = corpo(body);
  if (texto) partes.push(texto);
  partes.push(`### Como funciona\n\n${d.passosLead}\n\n${d.passos
    .map((p, i) => `${i + 1}. **${p.titulo}** ${p.texto} (${p.lista.join("; ")})`)
    .join("\n")}`);
  partes.push(`### ${d.camposTitulo}\n\nCampos típicos: ${d.campos.join(", ")}.`);
  partes.push(faq(d.faqTitulo, d.faq));
  return partes.join("\n\n");
}

function paginaComparativo({ id, data: d, body }: Comparativo): string {
  const partes = [cabecalho(d.h1, url(`/comparativos/${id}/`), d.subtitulo)];
  // The same labels as the summary cards in src/layouts/Comparativo.astro.
  partes.push(`### Resumo\n\n- **Escolha o TerraNode** ${d.resumo.terranode}\n- **Escolha ${d.concorrente}** ${d.resumo.concorrente}\n- **A diferença principal** ${d.resumo.diferenca}`);
  partes.push(`### Lado a lado\n\n| Critério | TerraNode | ${celula(d.concorrente)} |\n| --- | --- | --- |\n${d.tabela
    .map((l) => `| ${celula(l.criterio)} | ${celula(l.terranode)} | ${celula(l.concorrente)} |`)
    .join("\n")}`);
  partes.push(`### Diferenças\n\n${d.diferencas.map((x) => `- **${x.titulo}** ${x.texto}`).join("\n")}`);
  partes.push(`### ${d.ondeMelhor.titulo}\n\n${d.ondeMelhor.texto}`);
  const texto = corpo(body);
  if (texto) partes.push(texto);
  partes.push(faq("Perguntas frequentes", d.faq));
  partes.push(`### Fontes (consultadas em ${d.consultadoEm})\n\n${d.fontes.map((f) => link(f.label, f.url)).join("\n")}`);
  return partes.join("\n\n");
}

function paginaArtigo({ id, data: d, body }: Artigo): string {
  const data = dataPorExtenso(d.atualizadoEm ?? d.publicadoEm);
  return [
    cabecalho(d.h1, url(`/blog/${id}/`), d.subtitulo),
    `Por ${autorDe(d.autor).nome}, ${d.atualizadoEm ? "atualizado em" : "publicado em"} ${data}.`,
    corpo(body),
  ].join("\n\n");
}

/** /llms-full.txt: the summary, then every published page in full. */
export async function llmsFullTxt(): Promise<string> {
  const c = await conteudo();
  const s: string[] = [
    resumo(c),
    `## Perguntas frequentes\n\nURL: ${url("/")}\n\n${faqHome.map((f) => `**${f.q}**\n\n${f.a}`).join("\n\n")}`,
  ];
  const grupo = (titulo: string, paginas: string[]) => {
    if (paginas.length) s.push(`# ${titulo}\n\n${paginas.join("\n\n---\n\n")}`);
  };
  grupo("Funcionalidades", c.recursos.map(paginaRecurso));
  grupo("Soluções por setor", c.solucoes.map(paginaSolucao));
  grupo("Comparativos", c.comparativos.map(paginaComparativo));
  grupo("Blog", c.artigos.map(paginaArtigo));
  return `${s.join("\n\n")}\n`;
}
