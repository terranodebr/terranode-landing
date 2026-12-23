---
title: "Enviar dados pela API do TerraNode: do CSV ao projeto"
description: "Envie uma lista de postes em CSV pela API do TerraNode e crie o projeto de inspeção com camada, formulário e equipe, em Python ou em JavaScript."
h1: "A lista de postes chega ao celular de quem inspeciona"
subtitulo: "Este é o segundo de três artigos sobre a integração do TerraNode via API. Vamos enviar a lista de postes em CSV e criar o projeto de inspeção para a equipe de campo."
categoria: how-tos
autor: george-silva
publicadoEm: 2026-12-22
draft: true
capa:
  src: "../../assets/blog/enviar-dados-pela-api-do-terranode/capa.webp"
  alt: "Ilustração de um notebook sobre uma mesa, com linhas de código na tela, ligado por uma linha laranja a um poste de distribuição com transformador, ao lado de casas numa colina. A linha passa por três pontos: o primeiro está aceso e o segundo brilha."
setores: [energia]
recursos: [catalogos, cli-ia]
---

No [primeiro artigo](/blog/criar-chave-de-api-do-terranode/) desta série, deixamos prontos a chave de API e o formulário de inspeção. Agora vamos pegar a lista de postes do seu sistema de manutenção, transformar numa camada no TerraNode e colocar num projeto que a equipe abre no celular.

Quem faz isso é o comando `send`, o segundo do repositório [terranode-examples](https://github.com/terranodebr/terranode-examples). Ele tem versões em [Python](https://github.com/terranodebr/terranode-examples/blob/artigo-2/python/integracao-simples/send.py) e em [JavaScript](https://github.com/terranodebr/terranode-examples/blob/artigo-2/javascript/integracao-simples/send.js), cada uma com menos de 150 linhas.

![Diagrama da série em três artigos, um comando por artigo: prepare confere a chave e cria o formulário, send manda os postes e cria o projeto, receive recebe o webhook e grava as notas. O artigo 1 aparece como pronto e o artigo 2, send, está marcado como o atual.](../../assets/blog/enviar-dados-pela-api-do-terranode/tres-comandos.svg)

*Os três comandos da série. Este artigo cobre o `send`.*

## A lista

O `send` lê o arquivo `poles.csv`, que fica ao lado do comando. O do exemplo tem doze postes fictícios, em duas ruas.

```csv
numero_do_poste,latitude,longitude,tipo,alimentador
P-0001,-27.59520,-48.55210,Concreto duplo T,AL-07
P-0002,-27.59517,-48.55169,Concreto duplo T,AL-07
P-0003,-27.59514,-48.55128,Concreto duplo T,AL-07
P-0004,-27.59511,-48.55087,Concreto circular,AL-07
P-0005,-27.59508,-48.55046,Concreto duplo T,AL-07
P-0006,-27.59505,-48.55005,Concreto duplo T,AL-07
P-0007,-27.59610,-48.55195,Concreto duplo T,AL-09
P-0008,-27.59607,-48.55154,Concreto circular,AL-09
P-0009,-27.59604,-48.55113,Concreto duplo T,AL-09
P-0010,-27.59601,-48.55072,Concreto duplo T,AL-09
P-0011,-27.59598,-48.55031,Concreto duplo T,AL-09
P-0012,-27.59595,-48.54990,Concreto circular,AL-09
```

No uso de verdade, esse arquivo é a exportação do seu sistema. Para virar pontos no mapa, o CSV precisa de uma coluna `latitude` e uma `longitude`, com as coordenadas em WGS84. Sem elas, o arquivo entra como uma tabela sem geometria e os postes não aparecem no mapa.

As outras colunas são suas. A `numero_do_poste` é a que o eletricista vai digitar no formulário, e é por ela que a inspeção volta para o poste certo no terceiro artigo.

## Quem vai a campo

O `.env` do primeiro artigo ganha duas variáveis, com os e-mails de quem participa do projeto. Todos precisam já ser membros da organização.

```bash
TN_API_URL=https://api.terranode.com.br
TN_TOKEN=paste-the-api-key-secret-here
# Emails separated by commas. Everyone must be a member of the organization.
# Collectors get the form in the app.
TN_COLLECTORS=
# Managers can edit and finish the project in the web app.
TN_MANAGERS=
```

O coletor só vê no aplicativo os formulários em que está registrado. Por isso, o `send` coloca cada pessoa de `TN_COLLECTORS` na equipe do projeto e também no formulário de inspeção.

Só edita um projeto quem o criou ou quem é gestor dele. Aqui quem cria é a chave de API. Se ninguém mais for gestor, nenhuma pessoa consegue ajustar a equipe ou concluir o projeto pelo painel, nem mesmo um Gestor da organização. Ponha em `TN_MANAGERS` quem vai acompanhar a inspeção.

O comando procura cada e-mail entre os membros antes de enviar qualquer coisa. Se um deles não for membro, ele para ali e não cria nada.

## O envio do arquivo

No TerraNode, todo arquivo entra por um catálogo. O `send` usa um catálogo privado chamado "Postes para inspeção" e, se ele ainda não existir, cria na primeira vez que roda.

![Diagrama com as três chamadas do envio, em sequência. 1: POST em /uploads, na API, avisa que um arquivo vai chegar e devolve o id e o upload_url. 2: PUT do arquivo no upload_url, fora da API, sem token, com o mesmo Content-Type e válido por 15 minutos. 3: GET em /uploads/{id}, na API, repetido a cada 2 segundos até ready, com data_source_ids, ou failed.](../../assets/blog/enviar-dados-pela-api-do-terranode/envio-tres-chamadas.svg)

*As três chamadas do envio. Só a segunda não passa pela API.*

O envio do arquivo é feito em três chamadas. Na primeira, a gente avisa a API que um arquivo está a caminho, com `POST /catalogs/postes-para-inspecao/uploads`:

```json
{
  "filename": "postes-2026-12-22.csv",
  "content_type": "text/csv",
  "size_bytes": 655
}
```

A resposta traz o `id` do envio e um `upload_url`. A segunda chamada é um `PUT` do conteúdo do arquivo para esse endereço. Ele não é da API e não leva o token. Vale por 15 minutos e só aceita o `Content-Type` que você declarou na primeira chamada, então os dois têm de ser iguais.

Depois o TerraNode processa o arquivo, e isso não é imediato. A terceira chamada é um `GET` no envio, repetido a cada dois segundos até o `status` virar `ready` ou `failed`. Com `ready`, a resposta traz em `data_source_ids` a fonte de dados que o arquivo gerou. Com `failed`, o motivo vem em `error_message`.

Cada envio gera uma fonte de dados nova. Não há como reenviar um arquivo para atualizar a fonte anterior. Por isso o comando põe a data no nome do arquivo e cria um projeto por rodada de inspeção.

## O projeto da rodada

Com a fonte de dados pronta, falta uma chamada. O `POST /projects` cria o projeto já com a área, a camada dos postes, a equipe e o formulário. Este é o corpo inteiro, com ids de exemplo:

```json
{
  "name": "Inspeção de postes 2026-12-22",
  "status": "running",
  "geometry": {
    "type": "Polygon",
    "coordinates": [
      [
        [-48.5541, -27.5981],
        [-48.5479, -27.5981],
        [-48.5479, -27.59305],
        [-48.5541, -27.59305],
        [-48.5541, -27.5981]
      ]
    ]
  },
  "layers": [
    {
      "name": "Postes",
      "catalog_ref": "postes-para-inspecao",
      "data_source_ref": "0193f000-0000-7000-8000-00000000000a"
    }
  ],
  "members": [
    { "user_id": "0193f000-0000-7000-8000-00000000000b", "role": "collector" },
    { "user_id": "0193f000-0000-7000-8000-00000000000c", "role": "manager" }
  ],
  "participating_surveys": [
    {
      "survey_ref": "inspecao-de-postes",
      "member_user_ids": ["0193f000-0000-7000-8000-00000000000b"]
    }
  ]
}
```

O `status` igual a `running` cria o projeto em andamento, pronto para a equipe. Sem ele, o projeto nasce como rascunho.

A `geometry` é a área do projeto. Um projeto em andamento precisa de uma, e é ela que define o recorte do pacote offline que o aplicativo baixa. O comando calcula um retângulo em volta dos postes do CSV, com uns 200 metros de folga.

Em `layers`, a camada aponta para o catálogo e para a fonte de dados que o envio acabou de gerar. Em `members` e em `participating_surveys` entram as pessoas do `.env`, já trocadas de e-mail para id.

## Rodar

O repositório é o mesmo do primeiro artigo. Depois de preencher o `.env`:

```bash
docker build -t integracao .
docker run --rm --env-file .env integracao send
```

A saída deve ser parecida com esta:

```text
List uploaded to catalog postes-para-inspecao
Project created: Inspeção de postes 2026-12-22
  slug: inspecao-de-postes-2026-12-22
  status: running
  collectors: 1
  managers: 1
```

Com o projeto em andamento, o TerraNode monta o pacote offline sozinho. Quando o pacote fica disponível, o coletor abre o aplicativo, baixa o projeto e vê os doze postes no mapa.

![Aba Visão Geral do projeto Inspeção de postes, em andamento, com os doze postes no mapa de Florianópolis dentro da área do projeto e a coletora Ana Souza na equipe, com o pacote ainda não baixado](../../assets/blog/enviar-dados-pela-api-do-terranode/visao-geral.webp)

*O projeto criado pelo `send`, com os doze postes e o retângulo da área.*

![Lista da equipe do projeto: Ana Souza como Coletor, Carlos Lima como Gestor e a chave de API inspecao-de-postes como Gestor e Criador](../../assets/blog/enviar-dados-pela-api-do-terranode/equipe.webp)

*A equipe do projeto. A chave de API aparece como criadora, e o Carlos entrou como gestor pelo `TN_MANAGERS`.*

![Duas telas do aplicativo com o projeto Inspeção de postes aberto em sessão de campo. Na primeira, o mapa com os doze postes, a posição do coletor e o botão Coletar. Na segunda, o painel Camadas com a camada Postes ligada](../../assets/blog/enviar-dados-pela-api-do-terranode/app-mapa-camadas.webp)

*O projeto no celular da Ana: o mapa com o botão **Coletar** e a camada Postes, que saiu do CSV.*

Cada execução do `send` é uma rodada. Rodar de novo cria outra fonte de dados no catálogo e outro projeto, com a data do dia no nome.

## O que ficou pronto

Pronto! A lista de postes saiu de um arquivo e já está no celular da equipe, sem ninguém precisar importar nada no painel. O projeto tem a camada dos postes, o formulário de inspeção e a equipe, com coletores e gestores. O código deste artigo está na tag `artigo-2`; a versão mais recente está na `main`.

No terceiro artigo a equipe volta do campo. O comando `receive` escuta o webhook que o TerraNode envia quando o celular sincroniza, busca as inspeções e grava uma nota de manutenção para cada poste não conforme.

Os formatos de arquivo que um catálogo aceita estão em [importar dados](https://docs.terranode.com.br/catalogos/importar-dados/). As regras de quem recebe cada formulário, em [camadas e formulários do projeto](https://docs.terranode.com.br/projetos/camadas-e-formularios/).
