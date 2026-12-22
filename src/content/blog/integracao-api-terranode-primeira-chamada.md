---
title: "Integração com a API do TerraNode: a primeira chamada"
description: "Crie uma chave de API e deixe um script criar o formulário de inspeção de postes pela API do TerraNode, em Python ou em JavaScript, com Docker."
h1: "Do sistema de manutenção ao poste, sem redigitar a lista"
subtitulo: "O primeiro de três artigos sobre integrar o TerraNode por API. Aqui ficam prontos a chave, o formulário de inspeção e a primeira chamada."
categoria: how-tos
autor: george-silva
publicadoEm: 2026-12-22
draft: true
setores: [energia]
recursos: [formularios, cli-ia]
---

Quem cuida da manutenção de uma rede de distribuição já tem, em algum sistema, a lista dos postes que precisam de inspeção. O caminho dessa lista até o campo costuma ser manual. Alguém exporta para uma planilha e importa no painel. No fim do dia, a mesma pessoa abre as inspeções com defeito e digita as notas de manutenção de volta no sistema de origem.

Esta série de postagens troca esse vai e vem por uma integração com o TerraNode. Ela manda a lista de postes para o TerraNode, espera a equipe sincronizar e grava uma nota de manutenção para cada poste não conforme. O código está no repositório [terranode-examples](https://github.com/terranodebr/terranode-examples), em [Python](https://github.com/terranodebr/terranode-examples/tree/main/python/integracao-simples) e em [JavaScript](https://github.com/terranodebr/terranode-examples/tree/main/javascript/integracao-simples), com as mesmas funções e um Dockerfile em cada versão.

Este primeiro artigo cuida do que os outros dois precisam: uma chave de API e o formulário da inspeção, que o próprio script cria pela API.

## Os três comandos

Cada artigo acrescenta um comando ao repositório. O deste se chama `preparar`. Ele confirma a chave e cria o formulário de inspeção, se ainda não houver um. No segundo artigo entra o `enviar`, que cria um projeto com a lista de postes no mapa. O terceiro traz o `receber`, um servidor pequeno que o TerraNode avisa por webhook quando a equipe sincroniza, e que grava as notas de manutenção.

Os três usam a API pública do TerraNode, a mesma do painel web e do aplicativo. Antes de começar, confira na [página de preços](/precos/) se o plano da sua organização inclui chaves de API e webhooks.

## Uma chave só para o script

A chave de API é a credencial de um script. Ela pertence à organização, tem um papel como qualquer membro e não depende da conta de uma pessoa.

Quem cria a chave é um Gestor. Em **Configurações**, na aba **API**, o botão **Nova chave** pede um nome, as permissões e a validade. Nos exemplos a chave se chama `inspecao-de-postes`, tem as permissões de **Editor** e vale 90 dias. Evite a opção sem validade. Uma chave que nunca expira continua valendo anos depois, num servidor de que ninguém lembra mais.

Editor é o menor papel que serve aqui. A chave precisa criar o formulário neste artigo e importar dados e criar projetos no segundo, e o papel de Coletor não faz nenhuma dessas coisas. Convidar pessoas e criar outras chaves continua fora do alcance dela, o que limita o dano de um segredo vazado.

O segredo aparece uma vez só, na tela seguinte à criação, e não há como consultar depois. Se você perder, **Regenerar** troca o segredo da mesma chave e o antigo para de funcionar na hora.

<!-- print: aba API em Configurações, com a chave inspecao-de-postes recém-criada e o segredo visível -->

## O .env

Clone o repositório e entre na pasta da sua linguagem. Os comandos abaixo são os do Python, e para JavaScript só muda a pasta.

```bash
git clone https://github.com/terranodebr/terranode-examples.git
cd terranode-examples/python/integracao-simples
cp .env.example .env
```

O `.env` tem duas variáveis e fica fora do Git.

```bash
TN_API_URL=https://api.terranode.com.br
TN_TOKEN=cole-aqui-o-segredo-da-chave
```

Atenção ao endereço. A API responde em `api.terranode.com.br`. O painel fica em `app.terranode.com.br`, e uma chamada para lá devolve HTML com status 200, o que rende um erro de JSON bem pouco explicativo.

## O formulário em um arquivo

O eletricista responde a um formulário curto em cada poste. No repositório, esse formulário é o arquivo `formulario.json`, com sete campos.

| Rótulo | Tipo | Chave | Opções |
| --- | --- | --- | --- |
| Número do poste | Texto curto | `numero_do_poste` | |
| Situação | Escolha | `situacao` | Conforme, Não conforme |
| Componente | Escolha | `componente` | Poste, Cruzeta, Condutor, Isolador, Transformador |
| Severidade | Escolha | `severidade` | Baixa, Média, Alta |
| Descrição do dano | Texto longo | `descricao_do_dano` | |
| Fotos | Fotos | `fotos` | |
| Observação | Texto longo | `observacao` | |

A terceira coluna é a que interessa à integração. A chave é o nome do campo nas respostas da API, e o código do terceiro artigo lê cada inspeção por ela. Depois da primeira coleta as chaves travam, então vale decidir os nomes antes de alguém ir a campo.

Este é o arquivo inteiro. O `preparar` envia exatamente isso como corpo do `POST /surveys`.

```json
{
  "name": "Inspeção de postes",
  "slug": "inspecao-de-postes",
  "schema": {
    "x-terranode-order": [
      "numero_do_poste",
      "situacao",
      "componente",
      "severidade",
      "descricao_do_dano",
      "fotos",
      "observacao"
    ],
    "properties": {
      "numero_do_poste": {
        "title": "Número do poste",
        "x-terranode-widget": "shortText",
        "x-terranode-required": true
      },
      "situacao": {
        "title": "Situação",
        "x-terranode-widget": "choice",
        "x-terranode-required": true,
        "x-terranode-ui": {
          "options": ["Conforme", "Não conforme"],
          "selection": "single",
          "allow_new_entry": false
        }
      },
      "componente": {
        "title": "Componente",
        "x-terranode-widget": "choice",
        "x-terranode-ui": {
          "options": ["Poste", "Cruzeta", "Condutor", "Isolador", "Transformador"],
          "selection": "single",
          "allow_new_entry": false
        },
        "x-terranode-show-when": {
          "match": "all",
          "rules": [{ "field": "situacao", "op": "equals", "value": "Não conforme" }]
        }
      },
      "severidade": {
        "title": "Severidade",
        "x-terranode-widget": "choice",
        "x-terranode-ui": {
          "options": ["Baixa", "Média", "Alta"],
          "selection": "single",
          "allow_new_entry": false
        },
        "x-terranode-show-when": {
          "match": "all",
          "rules": [{ "field": "situacao", "op": "equals", "value": "Não conforme" }]
        }
      },
      "descricao_do_dano": {
        "title": "Descrição do dano",
        "x-terranode-widget": "longText",
        "x-terranode-required": true,
        "x-terranode-show-when": {
          "match": "all",
          "rules": [{ "field": "severidade", "op": "equals", "value": "Alta" }]
        }
      },
      "fotos": {
        "title": "Fotos",
        "x-terranode-widget": "photos",
        "x-terranode-show-when": {
          "match": "all",
          "rules": [{ "field": "situacao", "op": "equals", "value": "Não conforme" }]
        }
      },
      "observacao": {
        "title": "Observação",
        "x-terranode-widget": "longText"
      }
    }
  }
}
```

`name` e `slug` são o nome e o identificador do formulário. Dentro de `schema`, `x-terranode-order` dá a ordem dos campos, e `properties` traz um campo por chave, com o rótulo, o tipo e as regras.

Duas escolhas desse arquivo existem por causa da integração. A primeira é `allow_new_entry` desligado nos campos de escolha. Um campo de escolha pode aceitar texto novo digitado pelo coletor. Com isso ligado, um dia alguém digita "nao conforme" no celular, o script compara com "Não conforme" e o defeito passa sem nota.

A segunda são as regras em `x-terranode-show-when`. Componente, Severidade e Fotos só aparecem quando a situação é "Não conforme". A descrição do dano só aparece quando a severidade é "Alta", e nesse caso é obrigatória, porque um campo obrigatório com condição só é exigido quando está na tela. Num poste em bom estado, o eletricista preenche o número, marca "Conforme" e envia.

O mesmo formulário pode ser montado à mão, em **Formulários**, no painel. Com o arquivo, as chaves saem iguais às que o código espera.

## A primeira chamada

O `preparar` faz até três chamadas. Começa por `GET /auth/me`, que devolve o dono do token e a organização dele. Depois procura o formulário em `/surveys/inspecao-de-postes`. Se a resposta for `404`, ele envia o `formulario.json` com `POST /surveys`, e o formulário passa a existir na organização.

Este é o `preparar.py` inteiro. A única dependência é o `httpx`.

```python
"""Confere a chave de API e cria o formulário de inspeção, se ele ainda não existir."""

import json
import os
import sys
from pathlib import Path

import httpx

api = httpx.Client(
    base_url=os.environ["TN_API_URL"] + "/api/v1",
    headers={"Authorization": f"Bearer {os.environ['TN_TOKEN']}"},
)


def main():
    eu = api.get("/auth/me").raise_for_status().json()
    organizacao = eu["memberships"][0]
    print(f"Organização: {organizacao['org_slug']}")
    print(f"Papel da chave: {organizacao['role']}")

    definicao = json.loads(Path("formulario.json").read_text(encoding="utf-8"))
    resposta = api.get(f"/surveys/{definicao['slug']}")
    criado = resposta.status_code == 404
    if criado:
        resposta = api.post("/surveys", json=definicao)
    formulario = resposta.raise_for_status().json()

    estado = "criado" if criado else "já existia"
    print(f"Formulário {estado}: {formulario['name']}, revisão {formulario['revision']}")
    campos = formulario["schema"]["properties"]
    for chave in formulario["schema"]["x-terranode-order"]:
        print(f"  {chave:<19} {campos[chave].get('title') or ''}")


if __name__ == "__main__":
    try:
        main()
    except httpx.HTTPStatusError as erro:
        pedido = erro.request
        sys.exit(f"Erro {erro.response.status_code} em {pedido.method} {pedido.url.path}: {erro.response.text}")
```

E este é o `preparar.js`, que usa o `fetch` do próprio Node e não tem dependências.

```js
// Confere a chave de API e cria o formulário de inspeção, se ele ainda não existir.

import { readFile } from "node:fs/promises";

const base = `${process.env.TN_API_URL}/api/v1`;

function api(caminho, { method = "GET", body } = {}) {
  return fetch(base + caminho, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.TN_TOKEN}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
}

async function json(resposta) {
  if (!resposta.ok) {
    const caminho = new URL(resposta.url).pathname;
    throw new Error(`Erro ${resposta.status} em ${caminho}: ${await resposta.text()}`);
  }
  return resposta.json();
}

async function main() {
  const eu = await json(await api("/auth/me"));
  const organizacao = eu.memberships[0];
  console.log(`Organização: ${organizacao.org_slug}`);
  console.log(`Papel da chave: ${organizacao.role}`);

  const definicao = JSON.parse(await readFile("formulario.json", "utf8"));
  let resposta = await api(`/surveys/${definicao.slug}`);
  const criado = resposta.status === 404;
  if (criado) {
    resposta = await api("/surveys", { method: "POST", body: definicao });
  }
  const formulario = await json(resposta);

  const estado = criado ? "criado" : "já existia";
  console.log(`Formulário ${estado}: ${formulario.name}, revisão ${formulario.revision}`);
  const campos = formulario.schema.properties;
  for (const chave of formulario.schema["x-terranode-order"]) {
    console.log(`  ${chave.padEnd(19)} ${campos[chave].title ?? ""}`);
  }
}

try {
  await main();
} catch (erro) {
  console.error(erro.message);
  process.exit(1);
}
```

O token vai no cabeçalho `Authorization` de toda chamada. Não é preciso informar a organização, porque uma chave de API pertence a uma só.

Para rodar:

```bash
docker build -t integracao .
docker run --rm --env-file .env integracao preparar
```

A saída deve ser parecida com esta:

```text
Organização: sua-organizacao
Papel da chave: editor
Formulário criado: Inspeção de postes, revisão 1
  numero_do_poste     Número do poste
  situacao            Situação
  componente          Componente
  severidade          Severidade
  descricao_do_dano   Descrição do dano
  fotos               Fotos
  observacao          Observação
  local_envio         Localização do envio
```

O último campo não está no arquivo. O TerraNode acrescenta a localização do envio a todo formulário, e é ela que põe cada inspeção no mapa.

O formulário só precisa ser criado uma vez. Se você rodar o `preparar` de novo, ele encontra o formulário que já existe e só lista os campos.

<!-- print: formulário Inspeção de postes aberto no editor do painel depois de criado pelo script, com o campo Severidade selecionado e a condição de exibição -->

Quando dá errado, o status diz onde olhar. Com `401`, o token está ausente, expirado ou revogado, e o primeiro suspeito é um segredo colado pela metade no `.env`. O `402` vem quando o plano da organização não inclui chaves de API. Um `403` na criação do formulário indica uma chave com papel de Coletor. E se você mexer no `formulario.json` e errar, a API responde `400` com a lista dos campos com problema.

## O que ficou pronto

A chave existe, tem papel de Editor e vence em 90 dias. O formulário está na organização, com as chaves que o código dos próximos artigos vai ler. O código deste ponto está na tag `artigo-1` do repositório, e a `main` tem a versão mais recente.

No próximo artigo, o `enviar` pega um CSV de postes e cria com ele um projeto de inspeção, já com o formulário e a equipe.

Paginação, erros e as outras convenções da API estão na [documentação da API](https://docs.terranode.com.br/desenvolvedores/api/). Regenerar e revogar chaves, em [chaves de API e dispositivos](https://docs.terranode.com.br/organizacao/chaves-e-dispositivos/).
