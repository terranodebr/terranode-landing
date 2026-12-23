---
title: "Receber webhooks do TerraNode: do campo à manutenção"
description: "Receba os webhooks do TerraNode, confira a assinatura e grave uma nota de manutenção para cada poste não conforme, em Python ou em JavaScript."
h1: "A inspeção volta do campo como nota de manutenção"
subtitulo: "Este é o último de três artigos sobre a integração do TerraNode via API. Vamos cadastrar o webhook, receber as inspeções e gravar uma nota de manutenção para cada poste não conforme."
categoria: how-tos
autor: george-silva
publicadoEm: 2026-12-22
draft: true
capa:
  src: "../../assets/blog/receber-webhooks-do-terranode/capa.webp"
  alt: "Ilustração de um notebook sobre uma mesa, com linhas de código na tela, ligado por uma linha laranja a um poste de distribuição com transformador, ao lado de casas numa colina. A linha passa por três pontos: os dois primeiros estão acesos e o terceiro brilha."
setores: [energia]
recursos: [integracoes, cli-ia]
---

No [segundo artigo](/blog/enviar-dados-pela-api-do-terranode/) desta série, colocamos a lista de postes num projeto no celular da equipe. O eletricista vai a campo, responde ao formulário em cada poste e, quando o celular encontra sinal, as inspeções sobem para o TerraNode. Agora vamos fazer o caminho de volta, das inspeções até o seu sistema de manutenção.

Daria para perguntar à API de tempos em tempos se chegou alguma coisa. Com um webhook, é o TerraNode que avisa. O comando `receive`, o terceiro do repositório [terranode-examples](https://github.com/terranodebr/terranode-examples), recebe esse aviso, busca as inspeções e grava uma nota de manutenção para cada poste não conforme. Ele tem versões em [Python](https://github.com/terranodebr/terranode-examples/blob/artigo-3/python/integracao-simples/receive.py) e em [JavaScript](https://github.com/terranodebr/terranode-examples/blob/artigo-3/javascript/integracao-simples/receive.js), com cerca de cem linhas cada.

![Diagrama da série em três artigos, um comando por artigo: prepare confere a chave e cria o formulário, send manda os postes e cria o projeto, receive recebe o webhook e grava as notas. Os artigos 1 e 2 aparecem como prontos e o artigo 3, receive, está marcado como o atual.](../../assets/blog/receber-webhooks-do-terranode/tres-comandos.svg)

*Os três comandos da série. Este artigo cobre o `receive`.*

## O aviso

Um webhook é um endereço seu que o TerraNode chama quando algo acontece num projeto. Esta integração usa o aviso `batch.completed`.

O celular agrupa as coletas em um lote a cada sincronização, e o TerraNode avisa por lote, sem um webhook para cada coleta. O `batch.completed` sai quando tudo o que o lote declarou chegou ao servidor, as fotos também. Quem espera por ele não lê uma inspeção cujas fotos ainda estão subindo.

Este é o corpo inteiro de um `batch.completed`, com ids de exemplo:

```json
{
  "type": "batch.completed",
  "timestamp": "2026-12-22T17:40:00+00:00",
  "data": {
    "organization": {
      "id": "0193f000-0000-7000-8000-000000000001",
      "slug": "sua-organizacao"
    },
    "project": {
      "id": "0193f000-0000-7000-8000-000000000002",
      "slug": "inspecao-de-postes-2026-12-22"
    },
    "subject": {
      "type": "batch",
      "id": "0193f000-0000-7000-8000-000000000003"
    },
    "batch": {
      "sequence": 1,
      "collector_id": "0193f000-0000-7000-8000-00000000000b",
      "device_id": "0193f000-0000-7000-8000-000000000004"
    },
    "counts": { "responses": 12, "media": 5 }
  }
}
```

A mensagem diz o que aconteceu e em qual projeto. As respostas, as fotos e as coordenadas não vêm nela. O `receive` usa o `data.project.id` e o `data.subject.id`, que é o lote, e busca o resto na API com a chave do primeiro artigo.

## O webhook no painel

A chave de API desta série tem o papel de Editor, e só um Gestor configura webhooks. Por isso quem cadastra este é uma pessoa, no painel.

Em **Configurações**, na seção **Webhooks**, o botão **Novo webhook** abre um assistente de três passos.

Em **Destino** vai o endereço que recebe os avisos. Ele precisa usar HTTPS e apontar para um servidor público, e o TerraNode não entrega em `localhost` nem em rede interna. Em produção, é o endereço do servidor em que o `receive` roda. Para testar na sua máquina, use um túnel que publique a porta 8000 com HTTPS. Com o ngrok, por exemplo, o comando é `ngrok http 8000`, e o endereço que ele mostra é o que vai no cadastro.

Em **Eventos**, marque só o `batch.completed`.

Em **Projetos**, não escolha nenhum. Sem projetos, o webhook recebe os eventos de todos. O `send` cria um projeto novo a cada rodada, e um webhook limitado ao projeto de hoje não receberia nada da rodada de amanhã.

Ao lado de cada passo, a prévia mostra a requisição que o seu sistema vai receber.

![Assistente Novo webhook no passo Eventos, com só o batch.completed marcado e, ao lado, a prévia da requisição POST com os cabeçalhos e o corpo em JSON](../../assets/blog/receber-webhooks-do-terranode/novo-webhook.webp)

*O passo Eventos, com o `batch.completed` marcado e a prévia ao lado.*

Depois de criar, o assistente mostra o segredo do webhook, que começa com `whsec_`. Como o segredo da chave de API, ele aparece uma vez só. Cole na última variável do `.env`, que agora fica assim:

```bash
TN_API_URL=https://api.terranode.com.br
TN_TOKEN=paste-the-api-key-secret-here
# Emails separated by commas. Everyone must be a member of the organization.
# Collectors get the form in the app.
TN_COLLECTORS=
# Managers can edit and finish the project in the web app.
TN_MANAGERS=
# The webhook secret. It starts with whsec_ and is shown only once.
TERRANODE_WEBHOOK_SECRET=
```

## Rodar

```bash
docker build -t integracao .
docker run --rm --env-file .env -p 8000:8000 -v "$PWD/data:/app/data" integracao receive
```

O `-p` publica a porta 8000, em que o `receive` escuta. O `-v` guarda as notas numa pasta `data` fora do contêiner, e assim elas continuam lá depois de um reinício.

Na página do webhook, o botão **Testar** envia uma mensagem do tipo `ping`. Se o endereço e o segredo estiverem certos, ela aparece no terminal:

```text
Waiting for webhooks on port 8000
Received ping (0193f000-0000-7000-8000-000000000005)
```

## O que o comando faz com cada aviso

Primeiro ele confere a assinatura. As entregas seguem a especificação [Standard Webhooks](https://www.standardwebhooks.com/), e cada uma traz os cabeçalhos `webhook-id`, `webhook-timestamp` e `webhook-signature`. A biblioteca `standardwebhooks`, que existe para Python e para Node, refaz a conta com o seu segredo. Ela recusa a mensagem se a assinatura não bater ou se o horário for antigo demais. A conferência usa o corpo como chegou, antes de convertê-lo de JSON, porque converter e escrever de novo muda os bytes e a assinatura deixa de bater. Sem assinatura válida, o comando responde `401` e para. Qualquer pessoa que descubra o endereço pode mandar um `POST` para ele, e é pela assinatura que o comando sabe que a mensagem veio do TerraNode.

Depois ele responde `200`, antes de buscar qualquer coisa. O TerraNode espera a resposta por 10 segundos, e uma entrega sem resposta nesse prazo conta como falha.

Em seguida ele descarta repetições. A mesma mensagem pode chegar mais de uma vez, e o `webhook-id` é igual em todas as tentativas. O comando guarda em `data/received.txt` os ids que já tratou e ignora os que estão lá.

Por fim ele busca as inspeções do lote. A listagem `GET /projects/{projeto}/responses?batch={lote}` devolve as coletas que aquele lote trouxe, em páginas. As respostas de cada coleta vêm no detalhe dela, em `GET /projects/{projeto}/responses/{id}`, dentro de `result`, com um valor por chave de campo. As chaves são as do formulário do primeiro artigo. O comando lê `situacao` e grava uma nota quando ela é "Não conforme".

## A nota de manutenção

Cada nota é uma linha do arquivo `data/notes.jsonl`. Esta é uma nota inteira, quebrada em várias linhas para caber na página:

```json
{
  "pole": "P-0004",
  "component": "Cruzeta",
  "severity": "Alta",
  "damage_description": "Cruzeta trincada junto ao isolador",
  "remarks": null,
  "photos": 2,
  "response": "INSPECAO-DE-POSTES-00004",
  "inspected_by": "Ana Souza",
  "inspected_at": "2026-12-22T14:02:00+00:00",
  "location": { "type": "Point", "coordinates": [-48.55087, -27.59511] }
}
```

O número do poste, o componente e a severidade são o que o eletricista respondeu. A `damage_description` só vem preenchida quando a severidade é "Alta", porque é só nesse caso que o formulário mostra o campo. O `response` é o rótulo da coleta no TerraNode, e serve para buscar a inspeção de novo pela API. A `location` é o ponto em que o celular estava no envio.

Com doze postes inspecionados e dois não conformes, o terminal mostra:

```text
Received batch.completed (0193f000-0000-7000-8000-000000000006)
Batch 0193f000-0000-7000-8000-000000000003: 2 maintenance notes
```

![Página do webhook no painel, com a lista de Entregas: um batch.completed e um ping de teste, os dois com Sucesso, código HTTP 200 e uma tentativa](../../assets/blog/receber-webhooks-do-terranode/entregas.webp)

*No painel, o `ping` e o `batch.completed` aparecem como entregues, com `200`.*

Numa integração de verdade, o trecho que escreve no arquivo vira a chamada que abre a ordem de serviço no seu sistema de manutenção. O resto do comando continua igual.

## Quando a entrega falha

Se o seu servidor não responder com um status 2xx em 10 segundos, o TerraNode tenta de novo depois de cerca de 1 minuto, 5 minutos e 30 minutos. Quando cinco entregas seguidas falham em todas as tentativas, o TerraNode pausa o webhook e avisa os Gestores por e-mail. Ele não envia depois o que aconteceu durante a pausa. Para recuperar esse intervalo, a mesma listagem de coletas funciona sem o filtro de lote.

As novas tentativas não cobrem uma falha depois do `200`. O `receive` responde antes de buscar as inspeções. Se a busca falhar, o TerraNode considera a entrega feita e não repete. Por isso o comando só anota o `webhook-id` como tratado depois de gravar as notas. A entrega fica no histórico do webhook por 30 dias, e o botão **Reenviar** manda a mesma mensagem de novo.

Em produção, guarde a mensagem numa fila antes de responder. Assim o seu sistema repete a busca que falhou, e ninguém precisa clicar em **Reenviar**.

## O que ficou pronto

Pronto! Agora ninguém precisa redigitar a lista de postes nem as notas de manutenção. Os postes vão para o campo com o `send`, e cada não conformidade volta com o `receive`, já com componente, severidade e posição.

O código deste artigo está na tag `artigo-3`; a versão mais recente está na `main`. Para adaptar ao seu caso, você mexe em dois pontos: o `poles.csv`, que vira a exportação do seu sistema, e o arquivo de notas, que vira a chamada que abre a ordem de serviço.

Os outros eventos, a troca de segredo e o histórico de entregas estão na [documentação de webhooks](https://docs.terranode.com.br/desenvolvedores/webhooks/). A referência das rotas, na [documentação da API](https://docs.terranode.com.br/desenvolvedores/api/).
