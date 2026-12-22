// The home page FAQ. It lives here, not in src/pages/index.astro, because /llms-full.txt
// (src/pages/llms-full.txt.ts) repeats it word for word for language models.
import { TESTE } from "./planos";

const limitesDoTeste = new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(TESTE.limites);

export const faqHome = [
  {
    q: "Como funciona o teste grátis?",
    a: `Você cria a conta e usa o TerraNode por ${TESTE.dias} dias com os recursos do plano ${TESTE.nomeDoPlano}, sem pagar nada. Durante o teste: ${limitesDoTeste}.`,
  },
  {
    q: "O que preciso para começar?",
    a: "Um navegador para o painel web e celulares Android para a equipe de campo. Depois de criar a conta, você publica o primeiro formulário e a equipe já pode coletar, com ou sem sinal.",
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
