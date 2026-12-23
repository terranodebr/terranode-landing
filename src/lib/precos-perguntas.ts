// The questions at the end of /precos/. The page is built with the ones that need no number;
// once the browser has the prices, the same function writes the full list.

import { IMPLEMENTACAO, TESTE, type Precos } from "./planos";
import { brl, total } from "./precos-calculo";

export interface Pergunta {
  q: string;
  a: string;
}

const lista = (itens: string[]) => new Intl.ListFormat("pt-BR", { type: "conjunction" }).format(itens);
const cadaUm = (mensal: number | null) => (mensal === null ? "" : `, por ${brl(mensal)} por mês cada`);

export function perguntas(precos?: Precos): Pergunta[] {
  const p: Pergunta[] = [
    {
      q: "Como eu começo?",
      a: `Crie a conta e use o TerraNode por ${TESTE.dias} dias com os recursos do plano ${TESTE.nomeDoPlano}, sem pagar nada. A equipe já pode coletar no primeiro dia.`,
    },
  ];

  // The answers below are written from the same numbers as the cards, so they can't disagree.
  const planos = precos?.planos ?? [];
  const comColetorExtra = planos.filter((x) => x.coletorExtra && x.coletores !== null);
  const exemplo = comColetorExtra[0];
  const equipe = exemplo ? exemplo.coletores! + 3 : 0;
  const editoresLivres = planos.length > 0 && planos.every((x) => x.recursos.editor_seats === null);
  p.push({
    q: "Quem entra na conta do preço?",
    a:
      `Só os coletores, as pessoas que registram dados em campo pelo aplicativo.${editoresLivres ? " Gestores e editores não entram na conta." : ""} Cada plano já inclui um número de coletores no valor mensal. Uma equipe menor paga o mesmo valor.` +
      (exemplo
        ? ` Acima disso, cada coletor extra custa ${lista(comColetorExtra.map((x, i) => `${brl(x.coletorExtra!.mensal)}${i === 0 ? " por mês" : ""} no ${x.nome}`))}. Com ${equipe} coletores no ${exemplo.nome}, são ${brl(total(exemplo, equipe)!.mensal)} por mês.`
        : ""),
  });

  p.push({
    q: `O que o teste grátis de ${TESTE.dias} dias inclui?`,
    a: `Os recursos do plano ${TESTE.nomeDoPlano}, com três limites: não exporta coletas, não gera relatórios e tem 5 GB de armazenamento.`,
  });

  if (!precos) return p;

  const integracoes = planos
    .map((x, i) => {
      const novas = precos.integracoes[i];
      const jaTinha = precos.integracoes.slice(0, i).some((l) => l.length);
      if (!novas.length) return jaTinha ? "" : `O ${x.nome} não tem integrações.`;
      return `O ${x.nome} ${jaTinha ? "acrescenta" : "conecta"} ${lista(novas)}.`;
    })
    .filter(Boolean)
    .join(" ");
  p.push({
    q: "Quais planos têm integrações?",
    a: `${integracoes} Para outros sistemas, a implementação customizada custa ${brl(IMPLEMENTACAO.valorHora)} por hora, com mínimo de ${IMPLEMENTACAO.minimoHoras} horas.`,
  });

  const comPacoteCriptografado = planos.filter((x) => x.recursos.field_encryption === true);
  if (comPacoteCriptografado.length && comPacoteCriptografado.length < planos.length) {
    const { nome } = comPacoteCriptografado[0];
    p.push({
      q: `A criptografia só existe no ${nome}?`,
      a: `Não. Em todos os planos, as coletas ficam criptografadas no aparelho, na transmissão e no servidor. O ${nome} acrescenta a opção de criptografar também o pacote offline do projeto no aparelho, com mapas e camadas.`,
    });
  }

  if (planos.some((x) => x.anual < x.mensal * 12)) {
    p.push({
      q: "Tem desconto no pagamento anual?",
      a: precos.mesesGratis
        ? `Sim. No pagamento anual, você paga ${12 - precos.mesesGratis} meses e usa 12. O desconto vale para a conta inteira: plano, coletores extras e pacotes extras.`
        : "Sim. Escolha o pagamento anual na calculadora, no início da página, para ver quanto cada plano custa por ano.",
    });
  }

  const pacote = (recurso: string) => precos.pacotes.find((k) => k.recurso === recurso);
  const armazenamento = pacote("disk_space_gb");
  if (armazenamento) {
    p.push({
      q: "Posso comprar mais armazenamento?",
      a: `Sim, em pacotes de ${armazenamento.tamanho} GB${cadaUm(armazenamento.mensal)}. A calculadora no início da página soma os pacotes ao valor do plano.`,
    });
  }
  const creditos = pacote("ai_credits");
  if (creditos) {
    p.push({
      q: "Posso comprar mais créditos de IA?",
      a: `Sim, em pacotes de ${creditos.tamanho} créditos por mês${cadaUm(creditos.mensal)}. A calculadora também soma esses pacotes.`,
    });
  }
  return p;
}

export const perguntasLd = (itens: Pergunta[]) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: itens.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
