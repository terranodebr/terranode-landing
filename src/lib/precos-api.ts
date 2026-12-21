// The public plan catalog, read from the production API once per build. /precos/ is static
// like the rest of the site: a price changed in the app reaches the page on the next deploy.
//
// Build-only. The browser never imports this file: the page hands the calculator its numbers.

import copia from "../data/precos.json";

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

const URL_PADRAO = "https://api.terranode.com.br/api/v1/pricing";
const TENTATIVAS = 3;

function confere(dados: unknown): Catalogo {
  const c = dados as Catalogo;
  const ok =
    Array.isArray(c?.plans) &&
    c.plans.length > 0 &&
    c.plans.every((p) => p.slug && Number.isFinite(p.monthly_price_cents) && Number.isFinite(p.annual_price_cents) && p.features && Array.isArray(p.add_ons));
  if (!ok) throw new Error("resposta sem planos, ou em um formato que a página não conhece");
  if (c.currency !== "BRL") throw new Error(`moeda ${c.currency}: a página só escreve preços em reais`);
  return c;
}

async function busca(url: string): Promise<Catalogo> {
  let erro: unknown;
  for (let i = 1; i <= TENTATIVAS; i++) {
    try {
      const resposta = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15_000) });
      if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
      return confere(await resposta.json());
    } catch (e) {
      erro = e;
      if (i < TENTATIVAS) await new Promise((r) => setTimeout(r, 1000 * i));
    }
  }
  throw erro;
}

async function carrega(): Promise<Catalogo> {
  const url = process.env.PRECOS_URL || URL_PADRAO;
  try {
    return await busca(url);
  } catch (e) {
    const motivo = e instanceof Error ? e.message : String(e);
    // The deploy sets this: publishing the copy could put an old price back on the site,
    // while a failed deploy leaves the page that is live, which was right when it was built.
    if (process.env.PRECOS_OBRIGATORIO) throw new Error(`Preços: ${url} não respondeu (${motivo}).`);
    console.warn(`[precos] ${url} não respondeu (${motivo}). Usando a cópia de src/data/precos.json, que pode estar desatualizada.`);
    return confere(copia);
  }
}

export const catalogo = await carrega();
