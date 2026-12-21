// The home page FAQ. It lives here, not in src/pages/index.astro, because /llms-full.txt
// (src/pages/llms-full.txt.ts) repeats it word for word for language models.
export const faqHome = [
  {
    q: "Quando o TerraNode será lançado?",
    a: "Estamos em beta fechado com equipes de campo selecionadas. O lançamento público está previsto para os próximos meses, e quem está na lista é avisado primeiro.",
  },
  {
    q: "O que um early tester recebe?",
    a: "Acesso antecipado para sua equipe, onboarding acompanhado e um canal direto com o time do produto. Em troca, pedimos feedback das campanhas reais de campo.",
  },
  {
    q: "Funciona mesmo sem nenhum sinal?",
    a: "Sim. O aplicativo guarda formulários, fotos, áudios e geometrias no dispositivo, criptografados, e sincroniza tudo automaticamente quando a conexão volta.",
  },
  {
    q: "O TerraNode funciona com o meu ArcGIS?",
    a: "Sim. Conecte o ArcGIS Online ou Enterprise da sua organização por OAuth ou chave de API e escolha as camadas, tabelas e Image Services que vão para o catálogo, com a simbologia. O TerraNode só lê do portal: nada é alterado no seu ArcGIS.",
  },
  {
    q: "Meus dados de campo ficam com quem?",
    a: "Com você. Os dados pertencem à sua organização e podem ser exportados a qualquer momento* nos formatos abertos usuais de GIS. Os arquivos coletados offline ficam criptografados no aparelho e continuam criptografados no servidor. *Nos planos que incluem exportação: a página de preços mostra o que cada plano exporta.",
  },
];
