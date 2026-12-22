// What /precos/ does in the browser. When the page opens it asks the app's pricing API for
// the plans, and writes the calculator, the plan cards, the comparison table, the add-on
// cards and the questions from the answer. No price is written in this repository: the
// page shows what the app charges at that moment, or says it couldn't find out.

import { asset } from "./asset";
import { CADASTRO } from "./cta";
import { EMPRESA } from "./empresa";
import { TESTE, confere, montaPrecos, type Celula, type Plano, type Precos } from "./planos";
import { COLETORES, EXTRAS_CALCULADORA, brl, mensalNoAnual, rotuloAnual, rotuloColetores, total } from "./precos-calculo";
import { perguntas, perguntasLd, type Pergunta } from "./precos-perguntas";

/** The production API. PUBLIC_PRECOS_URL points a build at another environment. */
const PRECOS_URL: string = import.meta.env.PUBLIC_PRECOS_URL || "https://api.terranode.com.br/api/v1/pricing";

const svg = (tracos: string, espessura = 2) =>
  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${espessura}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${tracos}</svg>`;
const ABRE = svg('<path d="M12 5v14M5 12h14"/>');
const CERTO = svg('<path d="m5 12.5 4.5 4.5L19 7.5"/>', 2.4);
const FORA = svg('<path d="M7 12h10"/>');

/** Plan and add-on names come from the API, so everything written into markup goes through here. */
const esc = (texto: unknown) => String(texto).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

// ---- Markup ----

/** Also used by the build, for the questions that need no price. */
export const htmlPerguntas = (itens: Pergunta[]) =>
  itens
    .map(
      (f, i) =>
        `<details class="tn-home-pergunta"${i === 0 ? " open" : ""}><summary>${esc(f.q)}<span class="tn-home-pergunta__icone">${ABRE}</span></summary><p>${esc(f.a)}</p></details>`,
    )
    .join("");

/** Where the calculator starts: the smallest team a plan includes. */
const equipeInicial = (planos: Plano[]) => Math.min(...planos.flatMap((p) => p.coletores ?? []), 5);

/** Monthly or annual, over the cards: it changes the price each card shows. */
const htmlCobranca = ({ mesesGratis }: Precos) => `
    <fieldset class="tn-precos-cobranca">
      <legend class="tn-precos-sr">Forma de pagamento</legend>
      <label><input type="radio" name="tn-precos-cobranca" value="mensal" checked data-precos-cobranca><span>Mensal</span></label>
      <label><input type="radio" name="tn-precos-cobranca" value="anual" data-precos-cobranca><span>Anual${mesesGratis ? ` <em>${mesesGratis} meses grátis</em>` : ""}</span></label>
    </fieldset>`;

/**
 * Each plan's price in one row, at the top of the calculator. It sticks under the header
 * while the calculator is on screen, so the prices stay in sight while the sliders move.
 */
function htmlFixo({ planos }: Precos): string {
  const base = (p: Plano) => total(p, equipeInicial(planos))!;
  const itens = planos.map(
    (p) => `
        <li class="tn-precos-fixo__plano${p.id === TESTE.plano ? " tn-precos-fixo__plano--destaque" : ""}" data-fixo-plano="${esc(p.id)}">
          <span class="tn-precos-fixo__nome">${esc(p.nome)}</span>
          <span class="tn-precos-fixo__valor"><span data-fixo-total>${brl(base(p).mensal)}</span><small data-fixo-periodo>/mês</small></span>
        </li>`,
  );
  return `
      <div class="tn-precos-fixo">
        <ul class="tn-precos-fixo__lista" aria-label="Valor de cada plano">${itens.join("")}
        </ul>
      </div>`;
}

function htmlCalculadora(precos: Precos): string {
  const { planos, pacotes } = precos;
  const inicial = equipeInicial(planos);
  const editoresLivres = planos.every((p) => p.recursos.editor_seats === null);
  const campos = pacotes
    .map(
      (k) => `
      <div class="tn-precos-campo" data-precos-campo="${esc(k.recurso)}" data-pacote="${k.tamanho}">
        <div class="tn-precos-campo__linha">
          <label for="tn-precos-${esc(k.recurso)}">${esc(k.rotulo)}</label>
          <span class="tn-precos-campo__unidade"><input id="tn-precos-${esc(k.recurso)}" type="number" min="0" max="${k.campoMax}" step="${k.tamanho}" inputmode="numeric" value="0"> ${esc(k.unidade)}</span>
        </div>
        <input type="range" min="0" max="${k.faixaMax}" step="${k.tamanho}" value="0" aria-label="${esc(`${k.rotulo}, em ${k.unidade}`)}">
        <div class="tn-precos-campo__limites" aria-hidden="true"><span>0</span><span>${k.faixaMax.toLocaleString("pt-BR")} ${esc(k.unidade)}</span></div>
        <p class="tn-precos-campo__ajuda">Pacotes de ${k.tamanho} ${esc(k.unidade)}${k.mensal === null ? "" : `, a ${brl(k.mensal)}/mês cada`}.</p>
      </div>`,
    )
    .join("");
  return `
    <div class="tn-precos-ajuste" id="calcular">${htmlFixo(precos)}
    <div class="tn-precos-calc">
      <div class="tn-precos-calc__topo">
        <h2 class="tn-precos-calc__titulo">Calcule o valor para a sua equipe</h2>
      </div>
      <div class="tn-precos-calc__campos">
        <div class="tn-precos-campo" data-precos-campo="${COLETORES}" data-pacote="1">
          <div class="tn-precos-campo__linha">
            <label for="tn-precos-equipe">Coletores em campo</label>
            <input id="tn-precos-equipe" type="number" min="1" max="9999" step="1" inputmode="numeric" value="${inicial}">
          </div>
          <input type="range" min="${inicial}" max="50" step="1" value="${inicial}" aria-label="Coletores em campo">
          <div class="tn-precos-campo__limites" aria-hidden="true"><span>${inicial}</span><span>50</span></div>
          ${editoresLivres ? '<p class="tn-precos-campo__ajuda">Gestores e editores não entram na conta.</p>' : ""}
        </div>${campos}
      </div>
    </div>
    </div>
    <p class="tn-precos-sr" aria-live="polite" data-precos-status></p>`;
}

function htmlCartoes({ planos }: Precos): string {
  const cartoes = planos.map((p) => {
    const doTeste = p.id === TESTE.plano;
    // Before the calculator runs: the plan alone, for the team it includes.
    const base = total(p, equipeInicial(planos))!;
    const extras = Object.keys(EXTRAS_CALCULADORA)
      .filter((r) => r in p.recursos)
      .map((r) => `<p class="tn-precos-plano__regra" data-plano-extra="${r}">${esc(EXTRAS_CALCULADORA[r].linha(p.incluido[r], 0))}</p>`)
      .join("");
    return `
      <article class="tn-precos-plano${doTeste ? " tn-precos-plano--destaque tn-tema-escuro" : ""}" data-plano="${esc(p.id)}">
        <div class="tn-precos-plano__topo">
          <div class="tn-precos-plano__nome-linha">
            <h2 class="tn-precos-plano__nome">${esc(p.nome)}</h2>
            ${doTeste ? `<span class="tn-precos-plano__selo">${TESTE.dias} DIAS GRÁTIS</span>` : ""}
          </div>
          <p class="tn-precos-plano__resumo">${esc(p.resumo)}</p>
        </div>
        <div class="tn-precos-plano__preco">
          <span class="tn-rec-cap__rotulo" data-plano-coletores>${esc(rotuloColetores(p.coletores, equipeInicial(planos)).toUpperCase())}</span>
          <p class="tn-precos-plano__valor"><span data-plano-total>${brl(base.mensal)}</span><small data-plano-periodo>/mês</small></p>
          <p class="tn-precos-plano__anual" data-plano-anual>${esc(rotuloAnual(base, false))}</p>
          ${p.coletores === null ? "" : `<p class="tn-precos-plano__regra">${p.coletores} coletores incluídos no plano.${p.coletorExtra ? ` Coletor extra: ${brl(p.coletorExtra.mensal)}/mês.` : ""}</p>`}
          ${extras}
        </div>
        <a href="${p.id === "corporativo" ? `mailto:${EMPRESA.email}` : CADASTRO}" class="tn-rec-btn${doTeste ? " tn-rec-btn--claro" : ""}" data-mp-cta="precos_plano_${esc(p.id)}">${p.id === "corporativo" ? "Falar com o time" : "Começar teste grátis"}</a>
        <div class="tn-precos-plano__itens">
          ${p.herda ? `<p class="tn-precos-plano__herda">${esc(p.herda)}</p>` : ""}
          <ul class="tn-precos-lista">${p.inclui.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>
        </div>
      </article>`;
  });
  return `<div class="tn-precos-grade">${cartoes.join("")}</div>`;
}

function htmlTabela({ planos, comparacao, pacotes }: Precos): string {
  const colunas = planos.length + 1;
  const destaque = (p: Plano) => (p.id === TESTE.plano ? ' class="tn-cmp-tabela__tn"' : "");
  const linha = (nome: string, valor: (p: Plano) => string) =>
    `<tr><th scope="row">${nome}</th>${planos.map((p) => `<td data-rotulo="${esc(p.nome)}"${destaque(p)}>${valor(p)}</td>`).join("")}</tr>`;
  const grupo = (nome: string) => `<tr class="tn-precos-tabela__grupo"><th scope="rowgroup" colspan="${colunas}">${esc(nome)}</th></tr>`;
  const celula = (v: Celula) =>
    v === true
      ? `<span class="tn-precos-tabela__sim">${CERTO}<span class="tn-precos-sr">Incluído</span></span>`
      : v === false
        ? `<span class="tn-precos-tabela__nao">${FORA}<span class="tn-precos-sr">Não incluído</span></span>`
        : esc(v);
  const nomeDaLinha = (nome: string, link?: string) =>
    !link
      ? esc(nome)
      : link.startsWith("http")
        ? `<a href="${esc(link)}" target="_blank" rel="noopener" class="tn-precos-tabela__link" data-mp-cta="precos_tabela_docs">${esc(nome)}<span class="tn-precos-sr"> (documentação, abre em nova aba)</span><span aria-hidden="true"> ↗</span></a>`
        : `<a href="${esc(asset(link))}" class="tn-precos-tabela__link" data-mp-cta="precos_tabela_recurso">${esc(nome)}</a>`;

  const preco = [
    grupo("Equipe e preço"),
    linha("Preço por mês, no pagamento mensal", (p) => brl(p.mensal)),
    planos.some((p) => p.anual < p.mensal * 12) ? linha("Preço por mês, no pagamento anual", (p) => brl(mensalNoAnual(p))) : "",
    linha("Coletores incluídos no plano", (p) => String(p.coletores ?? "Ilimitados")),
    planos.some((p) => p.coletorExtra) ? linha("Coletor extra, por mês", (p) => (p.coletorExtra ? brl(p.coletorExtra.mensal) : "")) : "",
    ...pacotes.map((k) => linha(esc(EXTRAS_CALCULADORA[k.recurso].naTabela(k.tamanho)), (p) => (p.adicionais[k.recurso] ? brl(p.adicionais[k.recurso].mensal) : ""))),
  ].join("");
  const grupos = comparacao
    .map((g) => `<tbody>${grupo(g.grupo)}${g.linhas.map((l) => `<tr><th scope="row">${nomeDaLinha(l.nome, l.link)}</th>${l.valores.map((v, i) => `<td data-rotulo="${esc(planos[i].nome)}"${destaque(planos[i])}>${celula(v)}</td>`).join("")}</tr>`).join("")}</tbody>`)
    .join("");
  return `
    <table class="tn-cmp-tabela tn-precos-tabela">
      <thead><tr><th scope="col"><span class="tn-precos-sr">Recurso</span></th>${planos.map((p) => `<th scope="col"${destaque(p)}>${esc(p.nome)}</th>`).join("")}</tr></thead>
      <tbody>${preco}</tbody>
      ${grupos}
    </table>`;
}

/** The "beyond the plan" cards for the add-ons that cost the same on every plan. */
const htmlPacotes = ({ pacotes }: Precos) =>
  pacotes
    .filter((k) => k.mensal !== null)
    .map(
      (k) => `
      <article class="tn-precos-extra" data-precos-pacote>
        <h3 class="tn-precos-extra__nome">${esc(EXTRAS_CALCULADORA[k.recurso].nomePacote)}</h3>
        <p class="tn-precos-extra__valor">${brl(k.mensal!)}<small>/mês</small></p>
        <p class="tn-precos-extra__texto">${esc(EXTRAS_CALCULADORA[k.recurso].soma(k.tamanho))}</p>
        <a href="#calcular" class="tn-rec-btn" data-mp-cta="precos_pacote_${esc(k.recurso)}">Calcular o valor</a>
      </article>`,
    )
    .join("");

const ofertasLd = ({ planos }: Precos) => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: "TerraNode",
  applicationCategory: "BusinessApplication",
  operatingSystem: "Android, iOS, Web",
  offers: planos.map((p) => ({
    "@type": "Offer",
    name: `Plano ${p.nome}`,
    description: p.coletores === null ? "Coletores ilimitados, por mês" : `${p.coletores} coletores incluídos no plano, por mês`,
    price: (p.mensal / 100).toFixed(2),
    priceCurrency: "BRL",
  })),
});

// ---- The calculator ----

// Each slider covers the usual range and its number field takes any value; each keeps the
// other in step, and every card and the row of prices over the sliders recompute the total.
function ligaCalculadora(raiz: HTMLElement, planos: Plano[]) {
  const status = raiz.querySelector<HTMLElement>("[data-precos-status]");

  // The row of prices sticks just under the floating header, whose height changes with the width.
  const topo = document.querySelector<HTMLElement>("[data-rolagem-offset]");
  if (topo) {
    const mede = () => raiz.style.setProperty("--topo", `${topo.offsetHeight}px`);
    mede();
    new ResizeObserver(mede).observe(topo);
  }
  const cobranca = [...raiz.querySelectorAll<HTMLInputElement>("[data-precos-cobranca]")];

  // One field for the collectors and one for each add-on sold in packs.
  const campos = [...raiz.querySelectorAll<HTMLElement>("[data-precos-campo]")].map((el) => {
    const numero = el.querySelector<HTMLInputElement>('input[type="number"]')!;
    const faixa = el.querySelector<HTMLInputElement>('input[type="range"]')!;
    const pacote = Number(el.dataset.pacote) || 1;
    // A typed value stays inside the field's limits, and rounds up to the next pack.
    const le = (v: number) => Math.ceil(Math.min(Math.max(Math.round(v), Number(numero.min)), Number(numero.max)) / pacote) * pacote;
    return { recurso: el.dataset.precosCampo!, numero, faixa, le, valor: le(Number(numero.value)) };
  });

  const cartoes = planos.flatMap((plano) => {
    const el = [...raiz.querySelectorAll<HTMLElement>("[data-plano]")].find((c) => c.dataset.plano === plano.id);
    if (!el) return [];
    return [{
      plano,
      total: el.querySelector<HTMLElement>("[data-plano-total]")!,
      periodo: el.querySelector<HTMLElement>("[data-plano-periodo]")!,
      rotulo: el.querySelector<HTMLElement>("[data-plano-coletores]")!,
      anual: el.querySelector<HTMLElement>("[data-plano-anual]")!,
      extras: [...el.querySelectorAll<HTMLElement>("[data-plano-extra]")],
      fixo: [...raiz.querySelectorAll<HTMLElement>("[data-fixo-plano]")].find((f) => f.dataset.fixoPlano === plano.id),
    }];
  });

  // The sliders paint their own filled part from this variable.
  const pinta = (faixa: HTMLInputElement) => {
    const { min, max, value } = faixa;
    faixa.style.setProperty("--p", String((Number(value) - Number(min)) / (Number(max) - Number(min))));
  };

  const atualiza = () => {
    const anual = cobranca.find((c) => c.checked)?.value === "anual";
    const extras: Record<string, number> = {};
    let coletores = 1;
    for (const c of campos) {
      c.faixa.value = String(c.valor);
      pinta(c.faixa);
      if (c.recurso === COLETORES) coletores = c.valor;
      else extras[c.recurso] = c.valor;
    }
    const resumo: string[] = [];
    for (const c of cartoes) {
      c.rotulo.textContent = rotuloColetores(c.plano.incluido[COLETORES], coletores).toUpperCase();
      for (const linha of c.extras) {
        const recurso = linha.dataset.planoExtra!;
        const incluido = c.plano.incluido[recurso];
        const extra = extras[recurso] ?? 0;
        linha.textContent = EXTRAS_CALCULADORA[recurso].linha(incluido === null ? null : incluido + extra, extra);
      }
      const t = total(c.plano, coletores, extras);
      const fixoTotal = c.fixo?.querySelector<HTMLElement>("[data-fixo-total]");
      const fixoPeriodo = c.fixo?.querySelector<HTMLElement>("[data-fixo-periodo]");
      // The plan sells no add-on for something the visitor asked for.
      if (!t) {
        c.total.textContent = "Sob consulta";
        c.periodo.hidden = true;
        if (fixoTotal) fixoTotal.textContent = "Sob consulta";
        if (fixoPeriodo) fixoPeriodo.hidden = true;
        c.anual.textContent = "Este plano não vende esse extra. Fale com o time.";
        resumo.push(`${c.plano.nome}: sob consulta`);
        continue;
      }
      const exibido = brl(anual ? mensalNoAnual(t) : t.mensal);
      c.total.textContent = exibido;
      c.periodo.hidden = false;
      if (fixoTotal) fixoTotal.textContent = exibido;
      if (fixoPeriodo) fixoPeriodo.hidden = false;
      c.anual.textContent = rotuloAnual(t, anual);
      resumo.push(`${c.plano.nome}: ${exibido} por mês`);
    }
    if (status) status.textContent = resumo.join(". ");
  };

  for (const c of campos) {
    c.faixa.addEventListener("input", () => {
      c.valor = Number(c.faixa.value);
      c.numero.value = c.faixa.value;
      atualiza();
    });
    // Mid-edit the field can be empty or below its minimum: keep the last total until there's a number.
    c.numero.addEventListener("input", () => {
      if (c.numero.value === "" || Number(c.numero.value) < Number(c.numero.min)) return;
      c.valor = c.le(Number(c.numero.value));
      atualiza();
    });
    c.numero.addEventListener("blur", () => { c.numero.value = String(c.valor); });
  }
  for (const c of cobranca) c.addEventListener("change", atualiza);
  atualiza();
}

// ---- The request ----

async function busca(): Promise<Precos> {
  const resposta = await fetch(PRECOS_URL, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(15_000) });
  if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
  const avisa = import.meta.env.DEV ? (texto: string) => console.warn(`[precos] ${texto}`) : undefined;
  return montaPrecos(confere(await resposta.json()), avisa);
}

function escreve(precos: Precos) {
  const q = <T extends HTMLElement = HTMLElement>(seletor: string) => document.querySelector<T>(seletor);

  // Each of these holds a placeholder of the same shape until now.
  const planos = q("[data-precos-planos]");
  if (planos) {
    // The billing switch over the cards, the sliders under them.
    planos.innerHTML = htmlCobranca(precos) + htmlCartoes(precos) + htmlCalculadora(precos);
    planos.removeAttribute("aria-busy");
    ligaCalculadora(planos, precos.planos);
  }

  const tabela = q("[data-precos-tabela]");
  if (tabela) tabela.innerHTML = htmlTabela(precos);

  const extras = q("[data-precos-extras]");
  if (extras) {
    extras.querySelectorAll("[data-precos-pacote]").forEach((el) => el.remove());
    extras.insertAdjacentHTML("afterbegin", htmlPacotes(precos));
    extras.style.setProperty("--extras", String(extras.children.length));
  }

  const itens = perguntas(precos);
  const lista = q("[data-precos-perguntas]");
  if (lista) lista.innerHTML = htmlPerguntas(itens);
  const ld = q<HTMLScriptElement>("script[data-precos-perguntas-ld]");
  if (ld) ld.textContent = JSON.stringify(perguntasLd(itens));
  const ofertas = q<HTMLScriptElement>("script[data-precos-ofertas-ld]") ?? document.createElement("script");
  ofertas.type = "application/ld+json";
  ofertas.dataset.precosOfertasLd = "";
  ofertas.textContent = JSON.stringify(ofertasLd(precos));
  document.head.append(ofertas);
}

export function inicia() {
  const raiz = document.querySelector<HTMLElement>("[data-precos]");
  const erro = document.querySelector<HTMLElement>("[data-precos-erro]");
  if (!raiz || !erro) return;

  const tenta = async () => {
    // Back to the placeholder, for a second try.
    raiz.classList.remove("tn-precos-falhou");
    erro.hidden = true;
    try {
      escreve(await busca());
    } catch (motivo) {
      // A 404 or a 429 from the API comes without CORS headers, so it lands here as a failed request too.
      console.error("[precos]", motivo);
      raiz.classList.add("tn-precos-falhou");
      erro.hidden = false;
    }
  };
  erro.querySelector("[data-precos-de-novo]")?.addEventListener("click", tenta);
  tenta();
}
