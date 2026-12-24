// Plans and prices for /precos/. The prices, what each plan includes and the add-ons come
// from the app's pricing API, which the visitor's browser asks when the page opens
// (precos-pagina.ts), so the page says what the app charges. This file turns that answer
// into what the page shows, and holds what the API doesn't carry: the page's wording and
// links, and the facts that aren't plan features (support, the trial, custom work).

import { COLETORES, EXTRAS_CALCULADORA, type Adicional, type PlanoCalculo } from "./precos-calculo";

/** GET /pricing as the API documents it. Amounts are in centavos; a `null` feature is unlimited. */
export interface Catalogo {
  currency: string;
  features: { key: string; kind: string; label: string; unit: string; unit_label: string }[];
  plans: {
    slug: string;
    name: string;
    description: string;
    monthly_price_cents: number;
    annual_price_cents: number;
    features: Record<string, number | boolean | null>;
    add_ons: { slug: string; name: string; feature: string; increment: number; monthly_price_cents: number; annual_price_cents: number }[];
  }[];
}

/** The public docs, for comparison rows whose detail has no page on this site. */
const DOCS = "https://docs.terranode.com.br";

/** A plan feature as the API sends it: a count, a switch, or `null` for unlimited. */
type Valor = number | boolean | null | undefined;
type Recursos = Record<string, Valor>;

/** A table cell: text, or true/false for included/not included. */
export type Celula = string | boolean;

// ---- Written here, by plan: the API has no field for these ----

const TEXTOS: Record<string, { resumo: string; canais: string; prazo: string; suporte: string }> = {
  essencial: {
    resumo: "Coleta ilimitada, relatórios sob demanda e exportação dos seus dados.",
    canais: "E-mail",
    prazo: "Até 48h",
    suporte: "Suporte por e-mail em até 48h",
  },
  profissional: {
    resumo: "Relatórios agendados, GNSS externo e integração com ArcGIS Online, Google Sheets e Microsoft 365.",
    canais: "E-mail",
    prazo: "Até 24h",
    suporte: "Suporte por e-mail em até 24h",
  },
  corporativo: {
    resumo: "SSO, API, ArcGIS Enterprise e controle dos aparelhos em campo.",
    canais: "E-mail e WhatsApp",
    prazo: "Até 8h",
    suporte: "Suporte por e-mail e WhatsApp em até 8h",
  },
};

/** The trial runs on the plan named here, with these limits on top. Not in the API. */
export const TESTE = {
  dias: 21,
  plano: "profissional",
  nomeDoPlano: "Profissional",
  limites: ["sem exportação de coletas", "sem relatórios", "5 GB de armazenamento"],
};

/** Custom work, in centavos per hour. Not in the API. */
export const IMPLEMENTACAO = { valorHora: 30000, minimoHoras: 100 };

// ---- The comparison table ----

interface Linha {
  nome: string;
  /** A page on this site (/recursos/...) or in the docs. Rows with no such page have none. */
  link?: string;
  /** The API features the row reads. A row with none is a fact written here by hand. */
  chaves?: string[];
  celula: (r: Recursos, plano: string) => Celula;
  /**
   * The row's line on a plan card, shown where the plan differs from the one before it.
   * `null` keeps the row off the cards. Left out, the line is the row's name.
   */
  cartao?: ((r: Recursos, plano: string, anterior?: Recursos) => string) | null;
  /** How the integrations answer in the FAQ names it. */
  integracao?: string;
  /** About how many letters the cell's text has, where it is long: the placeholder's bar takes as many. */
  letras?: number;
}

const tem = (chave: string) => (r: Recursos) => r[chave] === true;

/** A count: `null` is unlimited, zero is not included. */
const conta = (valor: Valor, ilimitado: string, texto: (n: number) => string = String): Celula =>
  valor === null ? ilimitado : valor ? texto(Number(valor)) : false;

function exportacao(r: Recursos): Celula {
  const coletas = r.project_export_records;
  const trajetos = r.project_export_tracks;
  if (coletas === 0) return trajetos === 0 ? false : "Trajetos";
  const limite = typeof coletas === "number" ? `, até ${coletas.toLocaleString("pt-BR")} coletas por exportação` : "";
  return (trajetos === 0 ? "Coletas e mídias" : "Coletas, mídias e trajetos") + limite;
}

const GRUPOS: { grupo: string; linhas: Linha[] }[] = [
  {
    grupo: "Uso",
    linhas: [
      {
        nome: "Projetos ativos",
        link: DOCS + "/projetos/",
        chaves: ["active_projects"],
        celula: (r) => conta(r.active_projects, "Ilimitados"),
        cartao: (r) =>
          r.active_projects === null ? "Projetos, formulários e coletas ilimitados" : `${r.active_projects} projetos ativos, com formulários e coletas ilimitados`,
      },
      { nome: "Formulários", link: "/recursos/formularios/", celula: () => "Ilimitados", cartao: null },
      { nome: "Coletas", link: "/recursos/aplicativo/", celula: () => "Ilimitadas", cartao: null },
      {
        nome: "Gestores e editores",
        chaves: ["editor_seats"],
        celula: (r) => conta(r.editor_seats, "Ilimitados"),
        cartao: (r) => (r.editor_seats === null ? "Gestores e editores ilimitados" : `${r.editor_seats} gestores e editores`),
      },
      {
        nome: "Importar formulários do Survey123 (XLSForm)",
        link: "/recursos/integracoes/#survey123",
        celula: () => true,
        cartao: () => "Importação de formulários do Survey123 (XLSForm)",
      },
      {
        nome: "Armazenamento",
        chaves: ["disk_space_gb"],
        celula: (r) => conta(r.disk_space_gb, "Ilimitado", (n) => `${n} GB`),
        cartao: (r) => (r.disk_space_gb === null ? "Armazenamento ilimitado" : `${r.disk_space_gb} GB de armazenamento`),
      },
      { nome: "GNSS externo", link: "/recursos/aplicativo/", chaves: ["external_gnss"], celula: tem("external_gnss") },
    ],
  },
  {
    grupo: "Relatórios",
    linhas: [
      {
        nome: "Geração",
        link: "/recursos/relatorios/#envio",
        chaves: ["scheduled_reports"],
        celula: (r) => (r.scheduled_reports ? "Sob demanda e agendada" : "Sob demanda"),
        letras: 22,
        cartao: (r) => (r.scheduled_reports ? "Relatórios agendados" : "Relatórios sob demanda"),
      },
      {
        nome: "Modelos de relatório",
        link: "/recursos/relatorios/#modelos",
        chaves: ["report_templates"],
        celula: (r) => conta(r.report_templates, "Todos"),
        cartao: (r) => (r.report_templates === null ? "Todos os modelos de relatório" : `${r.report_templates} modelos de relatório`),
      },
      { nome: "Customização de relatório", chaves: ["report_customization"], celula: tem("report_customization") },
    ],
  },
  {
    grupo: "IA",
    linhas: [
      {
        nome: "Créditos de IA por mês",
        chaves: ["ai_credits"],
        celula: (r) => conta(r.ai_credits, "Ilimitados"),
        cartao: (r) => (r.ai_credits === null ? "Créditos de IA ilimitados" : `${r.ai_credits} créditos de IA por mês`),
      },
    ],
  },
  {
    grupo: "Dados",
    linhas: [
      { nome: "Fontes de dados públicas", link: DOCS + "/catalogos/dados-publicos/", celula: () => true },
      {
        nome: "Exportação de dados",
        link: DOCS + "/dados-de-campo/",
        chaves: ["project_export_records", "project_export_tracks"],
        celula: exportacao,
        letras: 26,
        cartao: (r, _plano, anterior) => {
          const ganhouTrajetos = anterior && anterior.project_export_tracks === 0 && anterior.project_export_records === r.project_export_records;
          return ganhouTrajetos ? "Exportação também dos trajetos" : `Exportação de ${String(exportacao(r)).toLowerCase()}`;
        },
      },
      {
        nome: "Leitura dos catálogos por OGC API Features",
        link: DOCS + "/catalogos/usar-em-outras-ferramentas/",
        chaves: ["ogc_api"],
        celula: tem("ogc_api"),
        cartao: () => "Catálogos no QGIS e em outras ferramentas, por OGC API Features",
      },
      { nome: "Log de atividades do projeto", chaves: ["project_events_view"], celula: tem("project_events_view") },
    ],
  },
  {
    grupo: "Integrações e automação",
    linhas: [
      {
        nome: "ArcGIS Online",
        link: "/recursos/integracoes/#arcgis",
        chaves: ["arcgis_online_integration"],
        celula: tem("arcgis_online_integration"),
        cartao: () => "Integração com ArcGIS Online",
        integracao: "ArcGIS Online",
      },
      {
        nome: "ArcGIS Enterprise",
        link: "/recursos/integracoes/#arcgis",
        chaves: ["arcgis_enterprise_integration"],
        celula: tem("arcgis_enterprise_integration"),
        cartao: () => "Integração com ArcGIS Enterprise",
        integracao: "ArcGIS Enterprise",
      },
      {
        nome: "Google Sheets",
        link: "/recursos/integracoes/#planilhas",
        chaves: ["google_sheets_integration"],
        celula: tem("google_sheets_integration"),
        cartao: () => "Integração com Google Sheets",
        integracao: "Google Sheets",
      },
      {
        nome: "Microsoft 365",
        link: "/recursos/integracoes/#planilhas",
        chaves: ["microsoft_integration"],
        celula: tem("microsoft_integration"),
        cartao: () => "Integração com Microsoft 365",
        integracao: "Microsoft 365",
      },
      // The CLI signs in with an API key, so the same feature unlocks both.
      { nome: "CLI tn", link: "/recursos/cli-ia/", chaves: ["api_access"], celula: tem("api_access"), cartao: null },
      { nome: "API", link: DOCS + "/desenvolvedores/api/", chaves: ["api_access"], celula: tem("api_access"), cartao: () => "API e CLI tn" },
      { nome: "Webhooks", link: DOCS + "/desenvolvedores/webhooks/", chaves: ["webhooks"], celula: tem("webhooks") },
    ],
  },
  {
    grupo: "Segurança e controle",
    linhas: [
      {
        nome: "Coletas criptografadas no aparelho, na transmissão e no servidor",
        link: "/recursos/seguranca/#criptografia",
        celula: () => true,
        cartao: null,
      },
      {
        nome: "Pacote offline criptografado no aparelho",
        link: "/recursos/seguranca/#criptografia",
        chaves: ["field_encryption"],
        celula: tem("field_encryption"),
      },
      {
        nome: "Revogar dispositivo em campo",
        link: DOCS + "/organizacao/chaves-e-dispositivos/#revogar",
        chaves: ["device_revocation"],
        celula: tem("device_revocation"),
      },
      {
        nome: "Apagar os dados de um aparelho à distância",
        link: DOCS + "/organizacao/chaves-e-dispositivos/#apagar-os-dados-de-um-aparelho",
        chaves: ["device_remote_wipe"],
        celula: tem("device_remote_wipe"),
      },
      { nome: "SSO", chaves: ["sso"], celula: tem("sso") },
    ],
  },
  {
    grupo: "Suporte",
    linhas: [
      { nome: "Canais", celula: (_r, plano) => TEXTOS[plano]?.canais ?? "", cartao: (_r, plano) => TEXTOS[plano]?.suporte ?? "", letras: 17 },
      { nome: "Prazo de resposta", celula: (_r, plano) => TEXTOS[plano]?.prazo ?? "", cartao: null },
    ],
  },
];

/**
 * What the page already knows before the API answers, for the placeholder it shows while
 * waiting: the plans it has copy for, and the table's rows.
 */
export const ESQUELETO = {
  planos: Object.entries(TEXTOS).map(([id, t]) => ({ id, resumo: t.resumo })),
  grupos: GRUPOS.map((g) => ({ grupo: g.grupo, linhas: g.linhas.map((l) => ({ nome: l.nome, letras: l.letras, externo: !!l.link?.startsWith("http") })) })),
};

/** Plan features the page leaves out on purpose: no page of the site presents them yet. */
const FORA_DA_PAGINA = ["geofence"];

// ---- The plans ----

export interface Plano extends PlanoCalculo {
  id: string;
  nome: string;
  resumo: string;
  /** Collectors the price covers. Only collectors are billed. `null` is unlimited. */
  coletores: number | null;
  /** What each collector beyond those costs, where the plan sells more. */
  coletorExtra?: Adicional;
  recursos: Recursos;
  /** Line above the list when the plan builds on the one before it. */
  herda?: string;
  inclui: string[];
}

/** An add-on sold in packs: one of the calculator's other fields, and a "beyond the plan" card. */
export interface Pacote {
  recurso: string;
  rotulo: string;
  unidade: string;
  /** How much one pack adds. */
  tamanho: number;
  /** Monthly price in centavos, when every plan charges the same. Otherwise each card does its own sum. */
  mensal: number | null;
  /** Where the calculator's slider ends, and the most its number field takes. */
  faixaMax: number;
  campoMax: number;
}

export interface Precos {
  planos: Plano[];
  comparacao: { grupo: string; linhas: { nome: string; link?: string; valores: Celula[] }[] }[];
  /** For each plan, the integrations it has that the plan before it lacks. */
  integracoes: string[][];
  pacotes: Pacote[];
  /**
   * Months the annual billing gives away, when the plans and every add-on give the same
   * whole number. `null` otherwise: the page then shows each annual price and makes no claim.
   */
  mesesGratis: number | null;
}

const numero = (valor: Valor) => (typeof valor === "number" ? valor : null);

/** Throws when the answer isn't a catalog the page can show. */
export function confere(dados: unknown): Catalogo {
  const c = dados as Catalogo;
  const ok =
    Array.isArray(c?.plans) &&
    Array.isArray(c?.features) &&
    c.plans.length > 0 &&
    c.plans.every((p) => p.slug && Number.isFinite(p.monthly_price_cents) && Number.isFinite(p.annual_price_cents) && p.features && Array.isArray(p.add_ons));
  if (!ok) throw new Error("resposta sem planos, ou em um formato que a página não conhece");
  if (c.currency !== "BRL") throw new Error(`moeda ${c.currency}: a página só escreve preços em reais`);
  return c;
}

/** What the page shows, from the API's answer. `avisa` hears what the page had to leave out. */
export function montaPrecos(catalogo: Catalogo, avisa: (texto: string) => void = () => {}): Precos {
  // A row whose feature the API no longer sends would show every plan as "not included".
  const conhecidos = new Set(catalogo.features.map((f) => f.key));
  const grupos = GRUPOS.map((g) => ({
    ...g,
    linhas: g.linhas.filter((l) => {
      const faltam = (l.chaves ?? []).filter((c) => !conhecidos.has(c));
      if (faltam.length) avisa(`A linha "${l.nome}" saiu da tabela: a API não tem mais ${faltam.join(", ")}.`);
      return !faltam.length;
    }),
  })).filter((g) => g.linhas.length);
  const linhas = grupos.flatMap((g) => g.linhas);

  const usados = new Set([COLETORES, ...FORA_DA_PAGINA, ...GRUPOS.flatMap((g) => g.linhas.flatMap((l) => l.chaves ?? []))]);
  const semLinha = catalogo.features.filter((f) => !usados.has(f.key));
  if (semLinha.length) {
    avisa(`A API tem recursos de plano que a página não mostra: ${semLinha.map((f) => `${f.key} (${f.label})`).join(", ")}. Dê uma linha a cada um em src/lib/planos.ts, ou ponha em FORA_DA_PAGINA.`);
  }

  const planos: Plano[] = catalogo.plans.map((p, i, todos) => {
    const adicionais: Record<string, Adicional> = {};
    for (const a of p.add_ons) {
      adicionais[a.feature] = { incremento: a.increment, mensal: a.monthly_price_cents, anual: a.annual_price_cents };
      if (a.feature !== COLETORES && !EXTRAS_CALCULADORA[a.feature]) {
        avisa(`O adicional "${a.name}" (${a.feature}) do plano ${p.name} não está na calculadora. Veja EXTRAS_CALCULADORA em src/lib/precos-calculo.ts.`);
      }
    }
    const antes = todos[i - 1];
    const inclui = linhas.flatMap((l) => {
      if (l.cartao === null) return [];
      const celula = l.celula(p.features, p.slug);
      const texto = l.cartao ? l.cartao(p.features, p.slug, antes?.features) : l.nome;
      if (celula === false || !texto) return [];
      if (!antes) return [texto];
      const mudou = celula !== l.celula(antes.features, antes.slug) || (l.cartao ? texto !== l.cartao(antes.features, antes.slug) : false);
      return mudou ? [texto] : [];
    });
    return {
      id: p.slug,
      nome: p.name,
      resumo: TEXTOS[p.slug]?.resumo ?? p.description,
      mensal: p.monthly_price_cents,
      anual: p.annual_price_cents,
      coletores: numero(p.features[COLETORES]),
      coletorExtra: adicionais[COLETORES],
      incluido: Object.fromEntries([COLETORES, ...Object.keys(EXTRAS_CALCULADORA)].map((r) => [r, numero(p.features[r])])),
      adicionais,
      recursos: p.features,
      herda: antes ? `Tudo do ${antes.name}, e:` : undefined,
      inclui,
    };
  });

  const comparacao = grupos.map((g) => ({
    grupo: g.grupo,
    linhas: g.linhas.map((l) => ({ nome: l.nome, link: l.link, valores: planos.map((p) => l.celula(p.recursos, p.id)) })),
  }));

  const integracoes = planos.map((p, i) =>
    linhas
      .filter((l) => l.integracao && l.celula(p.recursos, p.id) === true && (i === 0 || l.celula(planos[i - 1].recursos, planos[i - 1].id) !== true))
      .map((l) => l.integracao!),
  );

  const pacotes: Pacote[] = Object.entries(EXTRAS_CALCULADORA).flatMap(([recurso, campo]) => {
    const ofertas = planos.flatMap((p) => p.adicionais[recurso] ?? []);
    if (!ofertas.length) return [];
    const tamanho = Math.min(...ofertas.map((o) => o.incremento));
    const mesmoPreco = ofertas.every((o) => o.mensal === ofertas[0].mensal && o.incremento === ofertas[0].incremento);
    return [{ recurso, rotulo: campo.rotulo, unidade: campo.unidade, tamanho, mensal: mesmoPreco ? ofertas[0].mensal : null, faixaMax: tamanho * campo.pacotesNaFaixa, campoMax: tamanho * campo.pacotesNoCampo }];
  });

  const comPreco = planos.flatMap((p) => [p, ...Object.values(p.adicionais)]).filter((x) => x.mensal > 0);
  const meses = new Set(comPreco.map((x) => 12 - x.anual / x.mensal));
  const [unico] = meses;
  const mesesGratis = meses.size === 1 && Number.isInteger(unico) && unico > 0 ? unico : null;

  return { planos, comparacao, integracoes, pacotes, mesesGratis };
}
