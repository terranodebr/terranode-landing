---
title: "Criar chave de API do TerraNode para integrar seu sistema"
description: "Crie uma chave de API e deixe um script criar o formulário de inspeção de postes pela API do TerraNode, em Python ou em JavaScript, com Docker."
h1: "Do sistema de manutenção ao poste, sem redigitar a lista"
subtitulo: "Este é o primeiro de três artigos sobre a integração do TerraNode via API. Vamos preparar a chave, configurar o formulário de inspeção e fazer a primeira chamada."
categoria: how-tos
autor: george-silva
publicadoEm: 2026-12-22
draft: true
capa:
  src: "../../assets/blog/criar-chave-de-api-do-terranode/capa.webp"
  alt: "Ilustração de um notebook sobre uma mesa, com linhas de código na tela, ligado por uma linha laranja a um poste de distribuição com transformador, ao lado de casas numa colina. A linha passa por três pontos, e só o primeiro está aceso."
setores: [energia]
recursos: [formularios, cli-ia]
---

Quem cuida da manutenção de uma rede de distribuição já tem, em algum sistema, a lista dos postes que precisam de inspeção. O caminho dessa lista até o campo costuma ser manual. Alguém exporta para uma planilha e importa no painel. No fim do dia, a mesma pessoa abre as inspeções com defeito e digita as notas de manutenção de volta no sistema de origem.

A ideia desta série é tirar você desse vai e vem. A integração manda a lista de postes para o TerraNode, espera a equipe sincronizar e grava uma nota de manutenção para cada poste não conforme. Todo o código está no [terranode-examples](https://github.com/terranodebr/terranode-examples), em [Python](https://github.com/terranodebr/terranode-examples/tree/main/python/integracao-simples) ou [JavaScript](https://github.com/terranodebr/terranode-examples/tree/main/javascript/integracao-simples), à sua escolha. As duas versões funcionam igual e vêm com Dockerfile.

Neste primeiro artigo, vamos deixar pronto o que os outros dois vão usar: uma chave de API e o formulário de inspeção. E o formulário você nem precisa montar à mão, porque o próprio script cria ele pela API.

## Os três comandos

Cada artigo acrescenta um comando ao repositório. O deste se chama `prepare`. Ele confirma a chave e cria o formulário de inspeção, se ainda não houver um. No segundo artigo entra o `send`, que cria um projeto com a lista de postes no mapa. O terceiro traz o `receive`, um servidor pequeno que o TerraNode avisa por webhook quando a equipe sincroniza, e que grava as notas de manutenção.

![Diagrama da série em três artigos, um comando por artigo: prepare confere a chave e cria o formulário, send manda os postes e cria o projeto, receive recebe o webhook e grava as notas. O artigo 1, prepare, está marcado como o atual.](../../assets/blog/criar-chave-de-api-do-terranode/tres-comandos.svg)

*Os três comandos da série. Este artigo cobre o `prepare`.*

Os três usam a API pública do TerraNode, a mesma do painel web e do aplicativo. Antes de começar, confira na [página de preços](/precos/) se o plano da sua organização inclui chaves de API e webhooks.

## Uma chave só para o script

A chave de API é a credencial de um script. Ela pertence à organização, tem um papel como qualquer membro e não depende da conta de uma pessoa.

Quem cria a chave é um Gestor. Em **Configurações**, na aba **API**, o botão **Nova chave** pede um nome, as permissões e a validade. Nos exemplos a chave se chama `inspecao-de-postes`, tem as permissões de **Editor** e vale 90 dias. Evite a opção sem validade. Uma chave que nunca expira continua valendo anos depois, num servidor de que ninguém lembra mais.

Editor é o menor papel que serve aqui. A chave precisa criar o formulário neste artigo e importar dados e criar projetos no segundo, e o papel de Coletor não faz nenhuma dessas coisas. Convidar pessoas e criar outras chaves continua fora do alcance dela, o que limita o dano de um segredo vazado.

![Janela Nova chave de API com o nome inspecao-de-postes, as permissões Gestor, Editor e Coletor, com Editor marcado, a validade de 90 dias e o botão Criar chave](../../assets/blog/criar-chave-de-api-do-terranode/nova-chave.webp)

*A chave do exemplo: papel de Editor e validade de 90 dias.*

O segredo só vai aparecer uma vez. Copie antes de sair da tela, porque depois não será possível ver de novo. Perdeu? **Regenerar** cria outro para a mesma chave, e o antigo para de funcionar na hora.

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
TN_TOKEN=paste-the-api-key-secret-here
```

A API responde em `api.terranode.com.br`. O painel fica em `app.terranode.com.br`, e uma chamada para lá devolve HTML com status 200, o que rende um erro de JSON bem pouco explicativo.

## O formulário em um arquivo

O eletricista responde a um formulário curto em cada poste. No repositório, esse formulário é o arquivo `form.json`, com sete campos.

| Rótulo | Tipo | Chave | Opções |
| --- | --- | --- | --- |
| Número do poste | Texto curto | `numero_do_poste` | |
| Situação | Escolha | `situacao` | Conforme, Não conforme |
| Componente | Escolha | `componente` | Poste, Cruzeta, Condutor, Isolador, Transformador |
| Severidade | Escolha | `severidade` | Baixa, Média, Alta |
| Descrição do dano | Texto longo | `descricao_do_dano` | |
| Fotos | Fotos | `fotos` | |
| Observação | Texto longo | `observacao` | |

A chave é o nome do campo nas respostas da API, e é por ela que o código do terceiro artigo lê cada inspeção. Depois da primeira coleta as chaves travam, então vale decidir os nomes antes de alguém ir a campo.

Este é o arquivo inteiro. O `prepare` envia exatamente isso como corpo do `POST /surveys`.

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

Nos campos de escolha, `allow_new_entry` está desligado por causa da integração. Com ele ligado, o coletor pode digitar uma opção que não está na lista. Um dia alguém digita "nao conforme" no celular, o script compara com "Não conforme" e o defeito passa sem nota.

As regras em `x-terranode-show-when` dizem quando cada campo aparece. Componente, Severidade e Fotos só aparecem quando a situação é "Não conforme". A descrição do dano só aparece quando a severidade é "Alta", e nesse caso é obrigatória, porque um campo obrigatório com condição só é exigido quando está na tela. Num poste em bom estado, o eletricista preenche o número, marca "Conforme" e envia.

Também é possível criar o formulário manualmente, na seção de **Formulários**. Mas usando o arquivo, as chaves saem certinhas, do jeito que o código espera.

## A primeira chamada

O `prepare` faz até três chamadas. Começa por `GET /auth/me`, que devolve o dono do token e a organização dele. Depois procura o formulário em `/surveys/inspecao-de-postes`. Se a resposta for `404`, ele envia o `form.json` com `POST /surveys`, e o formulário passa a existir na organização.

Este é o `prepare.py` inteiro. A única dependência é o `httpx`.

```python
"""Checks the API key and creates the inspection form if it does not exist yet."""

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
    me = api.get("/auth/me").raise_for_status().json()
    membership = me["memberships"][0]
    print(f"Organization: {membership['org_slug']}")
    print(f"Key role: {membership['role']}")

    definition = json.loads(Path("form.json").read_text(encoding="utf-8"))
    response = api.get(f"/surveys/{definition['slug']}")
    created = response.status_code == 404
    if created:
        response = api.post("/surveys", json=definition)
    form = response.raise_for_status().json()

    state = "created" if created else "already exists"
    print(f"Form {state}: {form['name']}, revision {form['revision']}")
    fields = form["schema"]["properties"]
    for key in form["schema"]["x-terranode-order"]:
        print(f"  {key:<19} {fields[key].get('title') or ''}")


if __name__ == "__main__":
    try:
        main()
    except httpx.HTTPStatusError as error:
        request = error.request
        sys.exit(f"Error {error.response.status_code} on {request.method} {request.url.path}: {error.response.text}")
```

E este é o `prepare.js`, que usa o `fetch` do próprio Node e não tem dependências.

```js
// Checks the API key and creates the inspection form if it does not exist yet.

import { readFile } from "node:fs/promises";

const baseUrl = `${process.env.TN_API_URL}/api/v1`;

function api(path, { method = "GET", body } = {}) {
  return fetch(baseUrl + path, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.TN_TOKEN}`,
      ...(body && { "Content-Type": "application/json" }),
    },
    body: body && JSON.stringify(body),
  });
}

async function json(response) {
  if (!response.ok) {
    const path = new URL(response.url).pathname;
    throw new Error(`Error ${response.status} on ${path}: ${await response.text()}`);
  }
  return response.json();
}

async function main() {
  const me = await json(await api("/auth/me"));
  const membership = me.memberships[0];
  console.log(`Organization: ${membership.org_slug}`);
  console.log(`Key role: ${membership.role}`);

  const definition = JSON.parse(await readFile("form.json", "utf8"));
  let response = await api(`/surveys/${definition.slug}`);
  const created = response.status === 404;
  if (created) {
    response = await api("/surveys", { method: "POST", body: definition });
  }
  const form = await json(response);

  const state = created ? "created" : "already exists";
  console.log(`Form ${state}: ${form.name}, revision ${form.revision}`);
  const fields = form.schema.properties;
  for (const key of form.schema["x-terranode-order"]) {
    console.log(`  ${key.padEnd(19)} ${fields[key].title ?? ""}`);
  }
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
```

O token vai no cabeçalho `Authorization` de toda chamada. Não é preciso informar a organização, porque uma chave de API pertence a uma só.

Para rodar:

```bash
docker build -t integracao .
docker run --rm --env-file .env integracao prepare
```

A saída deve ser parecida com esta:

```text
Organization: sua-organizacao
Key role: editor
Form created: Inspeção de postes, revision 1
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

O formulário só precisa ser criado uma vez. Se você rodar o `prepare` de novo, ele encontra o formulário que já existe e só lista os campos.

![Editor de formulários do painel com o campo Severidade selecionado e as opções Baixa, Média e Alta. Nas propriedades, a condição Mostrar quando diz que o campo aparece se Situação é igual a Não conforme](../../assets/blog/criar-chave-de-api-do-terranode/editor-formulario.webp)

*O formulário criado pelo `prepare`, aberto no painel. A Severidade só aparece quando a Situação é "Não conforme".*

Quando dá errado, o status diz onde olhar. Com `401`, o token está ausente, expirado ou revogado, e o primeiro suspeito é um segredo colado pela metade no `.env`. O `402` vem quando o plano da organização não inclui chaves de API. Um `403` na criação do formulário indica uma chave com papel de Coletor. E se você mexer no `form.json` e errar, a API responde `400` com a lista dos campos com problema.

## O que ficou pronto

Pronto! Você já tem uma chave com permissão de **Editor** que é válida por 90 dias, e o formulário está criado na organização. Ele inclui os campos que vamos usar nos próximos artigos. O código deste artigo está na tag `artigo-1`; a versão mais recente está na `main`.

No próximo artigo, o `send` pega um CSV de postes e cria com ele um projeto de inspeção, já com o formulário e a equipe.

Paginação, erros e as outras convenções da API estão na [documentação da API](https://docs.terranode.com.br/desenvolvedores/api/). Regenerar e revogar chaves, em [chaves de API e dispositivos](https://docs.terranode.com.br/organizacao/chaves-e-dispositivos/).
