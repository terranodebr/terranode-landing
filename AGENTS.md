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
