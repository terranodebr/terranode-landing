import { defineCollection, reference, z } from "astro:content";
import { glob } from "astro/loaders";

// Astro 7 has no implicit "directory under src/content = collection" behaviour;
// a collection exists only once it is declared here with a loader.
// ajuda/ is still empty and stays undeclared: a glob over an empty directory only produces
// warnings.

// Every field the page renders lives in frontmatter so that Pages CMS can present
// it as a form field. The markdown body carries prose only.
const solucoes = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/solucoes" }),
  schema: z.object({
    /** <title> and og:title. Written for search, not for the H1. */
    title: z.string(),
    /** <meta name="description">. */
    description: z.string(),
    /** Sector label, matching the tag used in the home page carousel. */
    setor: z.string(),
    /** Page H1. Written for the reader. */
    h1: z.string(),
    /** Hero paragraph under the H1. */
    subtitulo: z.string(),
    /** Position in the /solucoes/ index, ascending. */
    ordem: z.number(),
    /**
     * Drafts are skipped by production builds entirely — see src/lib/solucoes.ts.
     * Defaults to true so a new page can never reach production by omission.
     */
    draft: z.boolean().default(true),
    /** Path under public/, or an absolute URL. Falls back to the site default. */
    image: z.string().optional(),

    /** H2 of the "O problema hoje" section. */
    doresTitulo: z.string(),
    /** Exactly 3: they sit side by side in one row of cards. */
    dores: z
      .array(
        z.object({
          titulo: z.string(),
          texto: z.string(),
        }),
      )
      .length(3),

    /** Lead under the "Como funciona" H2, which is the same on every sector page. */
    passosLead: z.string(),
    /**
     * Exactly 4: the layout gives each step its own icon, by position (configure,
     * team, collect, review), and the closing card lists the four titles.
     */
    passos: z
      .array(
        z.object({
          titulo: z.string(),
          texto: z.string(),
          /** Short lines under the text, one per item. */
          lista: z.array(z.string()).min(1).max(4),
        }),
      )
      .length(4),

    /** H2 of the "Formulário" section. */
    camposTitulo: z.string(),
    /** Typical form fields for the sector, rendered as chips. */
    campos: z.array(z.string()).min(1),

    /** H2 of the FAQ. */
    faqTitulo: z.string(),
    /**
     * Shape mirrors FaqItem in src/components/Faq.astro so it passes straight through.
     * A blank line in an answer starts a new paragraph.
     */
    faq: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
          badge: z.string().optional(),
        }),
      )
      .min(1),
  }),
});

const comparativos = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/comparativos" }),
  schema: ({ image }) => z.object({
    /** <title> and og:title. Written for search ("alternativa a X"), not for the H1. */
    title: z.string(),
    /** <meta name="description">. */
    description: z.string(),
    /** Competitor name as it appears in the table header and the index card. */
    concorrente: z.string(),
    /** Page H1. Written for the reader. */
    h1: z.string(),
    /** Hero paragraph under the H1. */
    subtitulo: z.string(),
    /** Position in the footer's Comparativos column, ascending. */
    ordem: z.number(),
    /** Same contract as solucoes: defaults to true, production builds skip drafts. */
    draft: z.boolean().default(true),
    /** Path under public/, or an absolute URL. Falls back to the site default. */
    image: z.string().optional(),
    /**
     * Whose screens go on the hero stage: one sector page's web panel and field app
     * (`palcosSetor` in src/lib/solucoes.ts), so only sectors that have screens are listed.
     * Pick the sector closest to the page's argument.
     */
    setor: z.enum([
      "energia", "topografia-e-cadastro", "meio-ambiente",
      "municipios", "agro", "saneamento-e-obras",
    ]),

    /** The three summary cards. Each text is a full sentence, starting with "Se". */
    resumo: z.object({
      concorrente: z.string(),
      terranode: z.string(),
      diferenca: z.string(),
    }),

    /**
     * Side-by-side table. Every claim about the competitor has to be backed by one
     * of the `fontes` below, and "A confirmar" is only acceptable while draft: true.
     */
    tabela: z
      .array(
        z.object({
          criterio: z.string(),
          terranode: z.string(),
          concorrente: z.string(),
        }),
      )
      .min(1),

    /**
     * Competitor side of the flow comparison (src/layouts/Comparativo.astro). The TerraNode
     * side is fixed in src/lib/fluxo.ts. `icone` picks one of its line icons.
     */
    fluxo: z.object({
      /** Column heading, with the article: "Com o Fulcrum". */
      titulo: z.string(),
      passos: z
        .array(
          z.object({
            icone: z.enum([
              "navegador", "desktop", "app", "nuvem", "planilha",
              "painel", "exportar", "config", "servidor", "revisao",
            ]),
            titulo: z.string(),
            detalhe: z.string(),
          }),
        )
        .min(3)
        .max(5),
      /**
       * The competitor's own product shot, at the top of its column; the TerraNode column
       * then shows the web panel of the page's `setor`. Without it, both columns are steps only.
       * Use the competitor's own material and credit it: `credito` links to the page the
       * image came from, and `licenca` is required when the image is under an open license.
       */
      tela: z
        .object({
          /** Relative to the .md file: "../../assets/concorrentes/<slug>.webp". */
          src: image(),
          alt: z.string(),
          credito: z.object({
            texto: z.string(),
            url: z.string().url(),
          }),
          licenca: z
            .object({
              nome: z.string(),
              url: z.string().url(),
            })
            .optional(),
        })
        .optional(),
    }),

    diferencas: z
      .array(
        z.object({
          titulo: z.string(),
          texto: z.string(),
        }),
      )
      .min(1)
      .max(3),

    /** Where the competitor is the better choice. Kept on purpose: it is what makes the rest credible. */
    ondeMelhor: z.object({
      titulo: z.string(),
      texto: z.string(),
    }),

    /** Shape mirrors FaqItem in src/components/Faq.astro so it passes straight through. */
    faq: z
      .array(
        z.object({
          q: z.string(),
          a: z.string(),
          badge: z.string().optional(),
        }),
      )
      .min(1),

    /**
     * Closing CTA card. Written for someone who uses this competitor
     * today: why switch, in one line, then the ask. The recap list reuses `diferencas`.
     */
    fechamento: z.object({
      titulo: z.string(),
      texto: z.string(),
    }),

    /** Pages the competitor claims were taken from. Prices change, so re-check before publishing. */
    fontes: z
      .array(
        z.object({
          label: z.string(),
          url: z.string().url(),
        }),
      )
      .min(1),
    /** Date the sources were last checked, as shown on the page (e.g. "18/09/2026"). */
    consultadoEm: z.string(),
  }),
});

const recursos = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/recursos" }),
  schema: z.object({
    /** <title> and og:title. Written for search, not for the H1. */
    title: z.string(),
    /** <meta name="description">. */
    description: z.string(),
    /** Feature name, shown in the hero pill and the footer. */
    recurso: z.string(),
    /** Page H1. Written for the reader. */
    h1: z.string(),
    /** Hero paragraph under the H1. */
    subtitulo: z.string(),
    /** Position in the footer's Produto column, ascending. */
    ordem: z.number(),
    /** Shows the Google Play badge in the hero and in the closing card. For the app's page. */
    loja: z.boolean().default(false),
    /** Same contract as solucoes: defaults to true, production builds skip drafts. */
    draft: z.boolean().default(true),
    /** Path under public/, or an absolute URL. Falls back to the site default. */
    image: z.string().optional(),

    /**
     * Blocos de conteúdo da página. Cada item tem `titulo`, a frase curta em negrito,
     * e `texto`, o detalhe. As ilustrações de cada bloco são escolhidas no layout
     * (src/layouts/Recurso.astro).
     */
    secoes: z
      .array(
        z.object({
          /** Âncora da seção (#importar). Sem acento, separado por hífen. */
          id: z.string().regex(/^[a-z0-9-]+$/),
          eyebrow: z.string(),
          titulo: z.string(),
          itens: z
            .array(
              z.object({
                titulo: z.string(),
                texto: z.string(),
              }),
            )
            .min(1),
          /** Linha curta abaixo dos itens, com ícone de cadeado. Usada para segurança. */
          nota: z.string().optional(),
        }),
      )
      .min(1),

    /** O recurso que mais merece destaque, com a gravação real que o mostra (`video`). */
    destaque: z
      .object({
        id: z.string().regex(/^[a-z0-9-]+$/),
        eyebrow: z.string(),
        titulo: z.string(),
        texto: z.string(),
        /** Linha curta abaixo do texto, com ícone de cadeado. Usada para privacidade. */
        nota: z.string().optional(),
        video: z
          .object({
            /** Caminho em public/. Toca mudo, em loop, a partir de quando entra na tela. */
            src: z.string(),
            /** Quadro estático em public/, mostrado antes de tocar e com movimento reduzido. */
            poster: z.string(),
            /**
             * A janela do navegador dentro da gravação, em pixels do quadro (largura ×
             * altura do vídeo). O hero recorta só essa área. `raio` arredonda os cantos
             * de cima do recorte. Meça alguns pixels para dentro da borda, para o fundo
             * preto da gravação não vazar. Sem isso, vale a janela da gravação de Catálogos.
             */
            janela: z
              .object({
                quadro: z.tuple([z.number().positive(), z.number().positive()]),
                x: z.number().min(0),
                y: z.number().min(0),
                largura: z.number().positive(),
                altura: z.number().positive(),
                raio: z.number().min(0).default(0),
              })
              .optional(),
            /** Descreve o que acontece no vídeo, para leitor de tela. */
            legenda: z.string(),
            /**
             * Trechos da gravação, mostrados abaixo dela: o trecho que está tocando
             * acende e enche a barra, e clicar em um pula para ele. `inicio` em segundos,
             * em ordem crescente, o primeiro em 0.
             */
            capitulos: z
              .array(
                z.object({
                  inicio: z.number().min(0),
                  titulo: z.string(),
                  texto: z.string(),
                }),
              )
              .min(2)
              .max(4)
              .optional(),
          })
          .optional(),
      })
      .optional(),

    /** Bloco curto de texto, sem ilustração, antes do fechamento. */
    complemento: z
      .object({
        eyebrow: z.string(),
        titulo: z.string(),
        texto: z.string(),
      })
      .optional(),

    /** Closing CTA card. `pontos` is the one-line recap of the page. Without `texto` the
     *  card says what the free trial includes (src/layouts/Recurso.astro). */
    fechamento: z.object({
      titulo: z.string(),
      texto: z.string().optional(),
      pontos: z.array(z.string()).min(1).max(4),
    }),
  }),
});

// Articles are the opposite of the other collections: the body carries the page, and
// frontmatter only what the layout, the index and search engines need.
const blog = defineCollection({
  // One flat file per article, so the id is the URL segment (/blog/<id>/), which is frozen
  // once published: GitHub Pages serves no 301s.
  loader: glob({ pattern: "*.md", base: "./src/content/blog" }),
  schema: ({ image }) => z.object({
    /** <title> and og:title. Written for search, not for the H1. */
    title: z.string(),
    /** <meta name="description"> and the card on /blog/. */
    description: z.string(),
    /** Page H1. Written for the reader. */
    h1: z.string(),
    /** Hero paragraph under the H1. */
    subtitulo: z.string(),
    /** Labels in src/lib/blog.ts. Not part of the URL, so an article can change category. */
    categoria: z.enum(["how-tos", "novidades", "casos", "engenharia"]),
    /** A founder, by name in kebab-case. src/lib/blog.ts resolves it against src/lib/time.ts. */
    autor: z.enum(["george-silva", "bruno-lima", "roque-betiol"]),
    publicadoEm: z.coerce.date(),
    /** Set when the content changes in substance, not for a typo. */
    atualizadoEm: z.coerce.date().optional(),
    /** Same contract as solucoes: defaults to true, production builds skip drafts. */
    draft: z.boolean().default(true),
    /** Relative to the .md file. Also becomes the social image, cropped to 1200×630. */
    capa: z
      .object({
        src: image(),
        alt: z.string(),
      })
      .optional(),
    /**
     * Text of the free-trial invitation, placed where the body has <!-- teste-gratis -->.
     * Optional: without it, or without `texto`, the card uses the defaults in
     * src/components/blog/Convite.astro.
     */
    convite: z
      .object({
        titulo: z.string(),
        texto: z.string().optional(),
      })
      .optional(),
    /** Sector pages the article relates to, by file name. A wrong name fails the build. */
    setores: z.array(reference("solucoes")).default([]),
    /** Feature pages the article relates to, by file name. A wrong name fails the build. */
    recursos: z.array(reference("recursos")).default([]),
  }),
});

export const collections = { solucoes, comparativos, recursos, blog };
