// The report's sections and the ones each template turns on, in the product's order
// (SECTIONS and TEMPLATES in terranode-backend, frontend/app/src/projects/reports/data.ts).

export const SECOES = {
  capa: "Capa",
  resumo: "Resumo",
  mapa: "Mapa",
  producao: "Produção",
  formularios: "Formulários",
  respostas: "Respostas",
  equipe: "Equipe",
  revisao: "Revisão",
  pendencias: "Pendências",
  fichas: "Fichas",
  tabela: "Tabela",
} as const;

export type SecaoId = keyof typeof SECOES;

/** By the template's name in src/content/recursos/relatorios.md. */
export const MODELOS: Record<string, SecaoId[]> = {
  "Diário de campo": ["resumo", "mapa", "producao", "equipe", "pendencias", "tabela"],
  Semanal: ["capa", "resumo", "mapa", "producao", "formularios", "equipe", "revisao", "pendencias"],
  Gerencial: ["capa", "resumo", "mapa", "producao", "formularios", "respostas", "equipe", "revisao"],
  Fotográfico: ["capa", "mapa", "fichas", "tabela"],
  "Laudo de ponto": ["capa", "mapa", "fichas"],
};

/** The example project on a 270 × 120 map: its area and its points, as [x, y, state], with v
 *  validated, r in review and x rejected. They follow the power line. */
export const AREA = "M20 88 L96 48 L228 12 L252 32 L200 98 L128 110 L40 106 Z";
export const PONTOS = [
  [34, 92, "v"], [48, 86, "v"], [61, 82, "v"], [74, 76, "r"], [86, 73, "v"], [99, 67, "v"],
  [112, 62, "x"], [124, 60, "v"], [138, 55, "v"], [151, 51, "r"], [165, 48, "v"], [178, 43, "v"],
  [192, 40, "v"], [206, 34, "x"], [219, 31, "v"], [233, 27, "r"], [120, 74, "v"], [127, 86, "v"],
  [133, 97, "r"], [170, 60, "v"], [178, 72, "v"], [187, 83, "v"],
] as const;
