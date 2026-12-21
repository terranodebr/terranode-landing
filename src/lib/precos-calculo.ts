// The price arithmetic of /precos/, shared by the build and by the calculator in the browser.
// No plan data here: the page hands each card its numbers, so this file is safe to bundle.
// Every amount is in centavos, as the pricing API sends it.

/** An add-on: `incremento` more of a feature, at a monthly and an annual price. */
export interface Adicional {
  incremento: number;
  mensal: number;
  anual: number;
}

/** What the calculator needs from a plan. */
export interface PlanoCalculo {
  mensal: number;
  anual: number;
  /** How much of each feature the plan includes. `null` is unlimited. */
  incluido: Record<string, number | null>;
  /** Add-ons the plan sells, by the feature they extend. */
  adicionais: Record<string, Adicional>;
}

/** The API's feature key for collectors, the only seats that are billed. */
export const COLETORES = "field_seats";

/** An add-on sold in packs, as the page presents it: a calculator field, a table row, a card. */
export interface Extra {
  rotulo: string;
  unidade: string;
  /** Where the slider ends and the most the number field takes, in packs. */
  pacotesNaFaixa: number;
  pacotesNoCampo: number;
  nomePacote: string;
  /** The pack in the comparison table and under its card, by pack size. */
  naTabela: (tamanho: number) => string;
  soma: (tamanho: number) => string;
  /** The card's line for what the plan includes plus what was added. `null` is unlimited. */
  linha: (total: number | null, extra: number) => string;
}

/** Fields the calculator offers besides collectors, by the feature the add-on extends. */
export const EXTRAS_CALCULADORA: Record<string, Extra> = {
  disk_space_gb: {
    rotulo: "Armazenamento extra",
    unidade: "GB",
    pacotesNaFaixa: 20,
    pacotesNoCampo: 999,
    nomePacote: "Pacote de armazenamento extra",
    naTabela: (n) => `Pacote de ${n} GB extra, por mês`,
    soma: (n) => `Cada pacote soma ${n} GB ao que o seu plano inclui.`,
    linha: (total, extra) =>
      total === null ? "Armazenamento ilimitado." : extra ? `${total} GB de armazenamento, com ${extra} GB extras.` : `${total} GB de armazenamento.`,
  },
  ai_credits: {
    rotulo: "Créditos de IA extras",
    unidade: "créditos",
    pacotesNaFaixa: 20,
    pacotesNoCampo: 99,
    nomePacote: "Pacote de créditos de IA",
    naTabela: (n) => `Pacote de ${n} créditos de IA, por mês`,
    soma: (n) => `Cada pacote soma ${n} créditos de IA por mês aos do seu plano.`,
    linha: (total, extra) =>
      total === null ? "Créditos de IA ilimitados." : extra ? `${total} créditos de IA por mês, com ${extra} extras.` : `${total} créditos de IA por mês.`,
  },
};

export interface Total {
  mensal: number;
  anual: number;
}

/**
 * What a team pays on a plan: its price, plus the add-ons that cover what goes beyond what
 * the plan includes. `extras` is how much more of each feature is wanted. Add-ons are sold
 * whole, so a partial one rounds up. `null` when the plan sells no add-on for something asked.
 */
export function total(plano: PlanoCalculo, coletores: number, extras: Record<string, number> = {}): Total | null {
  const incluidos = plano.incluido[COLETORES];
  const alem: Record<string, number> = { ...extras, [COLETORES]: incluidos == null ? 0 : Math.max(0, coletores - incluidos) };
  let { mensal, anual } = plano;
  for (const [recurso, quantidade] of Object.entries(alem)) {
    if (quantidade <= 0 || plano.incluido[recurso] === null) continue;
    const adicional = plano.adicionais[recurso];
    if (!adicional) return null;
    const pacotes = Math.ceil(quantidade / adicional.incremento);
    mensal += pacotes * adicional.mensal;
    anual += pacotes * adicional.anual;
  }
  return { mensal, anual };
}

/** "R$ 1.500", or "R$ 832,50" when there are centavos. The no-break space keeps it on one line. */
export const brl = (centavos: number) =>
  `R$ ${(centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: centavos % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

/** The annual bill per month, rounded to the real for display. */
export const mensalNoAnual = (t: Total) => Math.round(t.anual / 1200) * 100;

/** The card's line about annual billing, which depends on the billing the visitor picked. */
export function rotuloAnual(t: Total, anual: boolean): string {
  if (!anual) return `No pagamento anual: ${brl(mensalNoAnual(t))}/mês.`;
  const economia = t.mensal * 12 - t.anual;
  return `${brl(t.anual)} por ano.${economia > 0 ? ` Economia de ${brl(economia)}.` : ""}`;
}

/** The line above the price, saying how many collectors that price is for. */
export function rotuloColetores(incluidos: number | null, coletores: number): string {
  if (incluidos === null) return "Coletores ilimitados";
  return coletores <= incluidos ? `${incluidos} coletores incluídos` : `${coletores} ${coletores === 1 ? "coletor" : "coletores"}`;
}
