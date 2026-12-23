# AGENTS.md

Regras para quem escreve ou altera este site, pessoa ou agente. O `README.md` explica como rodar o projeto.

## Blog

Os artigos ficam em `src/content/blog/`, um arquivo Markdown por artigo. O layout é `src/layouts/Artigo.astro`.

### Todo artigo tem um CTA

Nenhum artigo é publicado sem um CTA para o teste grátis. O layout garante um, o cartão "Começar teste grátis" no fim de cada artigo. Não remova esse cartão.

O corpo pode ter outros CTAs, onde fizerem sentido para o texto. O link é o cadastro do app, `https://app.terranode.com.br/cadastro` (`CADASTRO`, em `src/lib/cta.ts`). A citação sobre o Android que alguns artigos trazem depois da introdução é um exemplo, e não é obrigatória.

### O convite no meio do artigo

Para um CTA mais forte no corpo, escreva `<!-- teste-gratis -->` numa linha própria, no ponto do texto em que o leitor está mais convencido, em geral logo depois da seção que mostra o produto. O layout troca a marca por um cartão escuro com a tela do app, o que o teste inclui e o botão para o cadastro. O componente é `src/components/blog/Convite.astro`.

Use uma marca só por artigo. O título e o texto do cartão têm um padrão, e cada artigo pode trocar os dois no frontmatter. O texto é opcional:

```yaml
convite:
  titulo: "Sua próxima campanha com o dado no Brasil e criptografado desde o celular"
  texto: "Crie a conta e use o TerraNode por 21 dias com os recursos do plano Profissional. ..."
```

O cartão lista só o que o plano do teste inclui (`TESTE`, em `src/lib/planos.ts`): durante o teste não há exportação de coletas nem relatórios. Não prometa no cartão o que o teste não entrega.

### Todo CTA do blog leva UTMs

Escreva o link do cadastro sem parâmetros no Markdown. O build acrescenta os UTMs em todos os links para o cadastro no corpo e nos cartões das páginas do blog. O cabeçalho e o rodapé ficam sem UTMs. A função é `linkCadastro()`, em `src/lib/cta.ts`.

| Parâmetro | Valor |
| --- | --- |
| `utm_source` | `blog` |
| `utm_medium` | `artigo` em uma página de artigo, `indice` em `/blog/` |
| `utm_campaign` | o slug do artigo, ou `indice` em `/blog/` |
| `utm_content` | a posição do link: `corpo`, `convite` ou `fechamento` |

Exemplo, para o link no corpo de um artigo:

```
https://app.terranode.com.br/cadastro?utm_source=blog&utm_medium=artigo&utm_campaign=como-revisar-coletas-de-campo&utm_content=corpo
```

Ao criar um CTA novo em uma página do blog, use `linkCadastro()` com uma posição nova em `PosicaoCta`, e acrescente a posição à tabela acima. Não escreva UTMs à mão.

## Título e meta description

Toda página publicada tem `title` e `description` próprios. Nas coleções de `src/content/`, os dois ficam no frontmatter. Nas páginas de `src/pages/`, ficam nas constantes passadas ao `Base`. O `Base` (`src/layouts/Base.astro`) escreve os dois no `<title>`, no `<meta name="description">` e nas tags `og:` e `twitter:`.

### O título leva as palavras do endereço

O `<title>` contém as palavras do fim do endereço da página, sem contar acentos e no mesmo número. `/solucoes/telecom/` pede "telecom" no título, e `/recursos/catalogos/` pede "Catálogos", no plural. Palavras curtas como "de", "do" e "ao" podem ficar de fora. O H1 não conta, porque auditorias como a do Ubersuggest comparam o endereço só com o `<title>`.

O título continua escrito para busca. Mantenha a frase que a página quer ranquear e acrescente a palavra do endereço, como em "Aplicativo de telecom para vistoria de sites - TerraNode".

### O título tem de 30 a 60 caracteres

Contando o " · TerraNode" ou " - TerraNode" do fim. Acima de 60, o Google corta o título no resultado e o Ubersuggest marca como longo; abaixo de 30, marca como curto. Quando a frase não cabe, encurte a frase, não a palavra do endereço. O sufixo pode sair quando o título já traz "TerraNode" ou quando não há espaço, como em "Integrações com ArcGIS, Google Sheets e Survey123".

Não troque o endereço de uma página publicada para cumprir essa regra. O GitHub Pages não faz redirecionamento, e a troca quebra links e perde o histórico da página na busca. Mude o título.

### A descrição

A descrição tem até 160 caracteres e diz o que a pessoa encontra ou consegue fazer na página, com a palavra principal do título. Cada página tem a sua: não copie a descrição de outra.

## Texto fora dos links

Toda página publicada tem pelo menos 300 palavras fora de links. Auditorias como a do Ubersuggest não contam o texto dentro de `<a>`, nem o do cabeçalho e do rodapé. Uma página de índice em que cada card é um link inteiro, como `/blog/` e `/solucoes/`, fica quase vazia para elas, por mais texto que os cards tenham.

Numa página assim, escreva uma seção de texto corrido fora dos cards, que diga para quem é a página e o que ela reúne. `/blog/` e `/solucoes/` usam o layout da seção "O que nos move" de `/sobre/` (`tn-sobre-missao` e `tn-sobre-valores`). O texto segue as mesmas regras do resto do site: só fatos que o produto já entrega e que outras páginas publicadas já afirmam.

Para conferir, rode `npm run build` e conte as palavras de `dist/<página>/index.html` depois de tirar `<header>`, `<footer>`, `<nav>`, `<script>`, `<style>` e todo `<a>…</a>`.

## Preços

Nenhum preço, limite de plano ou valor de adicional é escrito à mão no site. O navegador busca tudo isso na API de preços de produção quando a pessoa abre `/precos/`. O `README.md` explica o mecanismo.

Em `src/lib/planos.ts` fica só o que a API não informa: o nome e o link de cada linha da tabela, o resumo de cada plano, os canais e prazos de suporte, o teste grátis e a implementação customizada. Esses textos são afirmações sobre o produto e mudam com aprovação de quem responde pelo comercial.

Uma linha da tabela que depende do plano declara em `chaves` o recurso da API que ela lê, e a célula sai do valor da API. Não escreva `true` ou `false` fixo para um recurso que a API informa.

Outras páginas não citam preço nem limite de plano. Elas apontam para `/precos/`.

Ao mudar o HTML que `src/lib/precos-pagina.ts` monta, mude também o esqueleto em `src/pages/precos.astro`, que ocupa o lugar dele até a API responder. Os dois precisam ter a mesma altura.
