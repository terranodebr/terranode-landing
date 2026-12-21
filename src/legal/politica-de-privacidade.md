# Política de Privacidade do TerraNode

**Versão:** v1.0  **Publicação:** 4 de dezembro de 2026  **Vigência:** a partir de 4 de janeiro de 2027  **Histórico:** CHANGELOG.md

## 1. Sobre esta Política
O TerraNode é uma plataforma de coleta e gestão de dados geoespaciais usada por
organizações (empresas e órgãos que contratam o TerraNode). Esta Política
explica como tratamos dados pessoais em dois papéis diferentes:

- **Controlador:** quando decidimos por que e como os dados são tratados
  (site, sua conta, faturamento, segurança e melhoria do produto). Seção 3.
- **Operador:** quando tratamos dados em nome da organização que usa o
  TerraNode, principalmente os dados coletados em campo. Seção 4.

**Onde ler, conforme o seu caso:**
- Visitante do site terranode.com.br: seções 3.1 e 13.
- Usuário de uma organização (Web-App): seções 3, 6 a 11.
- Coletor de campo (app Android): seções 4 e 5, depois 10.

## 2. Definições
Os termos abaixo seguem o art. 5º da Lei nº 13.709/2018.
- **Dado pessoal:** informação relacionada a pessoa natural identificada ou
  identificável.
- **Titular:** pessoa natural a quem se referem os dados pessoais.
- **Controlador:** quem toma as decisões sobre o tratamento.
- **Operador:** quem trata dados pessoais em nome do controlador.
- **Encarregado:** pessoa indicada para ser o canal de comunicação com os
  titulares e com a Autoridade Nacional de Proteção de Dados (ANPD).
- **Tratamento:** toda operação com dados pessoais, como coleta, uso, acesso,
  armazenamento, compartilhamento e eliminação.
- **Organização:** a empresa ou pessoa que contrata o TerraNode.
- **Usuário:** a pessoa com conta no TerraNode.
- **Coletor:** o Usuário que coleta dados em campo pelo app Android.

## 3. Dados que tratamos como controlador
Controlador: Metageo Sistemas de Informações Geográficas LTDA, CNPJ
57.375.087/0001-07, Rua Leonel Pereira, 2099, Casa 223, Cachoeira do Bom Jesus,
Florianópolis/SC, CEP 88056-500.

| Tratamento | Dados | Finalidade | Base legal | Destinatários | Retenção |
|---|---|---|---|---|---|
| 3.1 Site | páginas vistas e cliques, sem identificador no navegador e sem IP | medir audiência e conversão | art. 7º, IX | Mixpanel | 24 meses |
| 3.2 Conta | nome, e-mail, telefone, organização, credenciais | criar e manter a conta, autenticar | art. 7º, V | Google Cloud | enquanto a conta existir + 6 meses após a exclusão |
| 3.3 Faturamento | dados do pagador, meio de pagamento (Pix Automático, cartão), cobranças, NFS-e | cobrar e emitir nota fiscal | art. 7º, V e II | Asaas (pagamento e NFS-e) | até a prescrição dos créditos tributários: 5 anos contados do primeiro dia do exercício seguinte (arts. 173, I, e 195, parágrafo único, da Lei nº 5.172/1966) |
| 3.4 Telemetria e erros | eventos de uso ligados ao identificador interno do usuário ou da organização, sem nome, e-mail ou documento (no servidor e no navegador da Web-App), com a página visitada e a cidade e o país estimados pelo IP, que o Mixpanel não guarda; relatórios de erro configurados para não conter dados pessoais nem o IP, com mascaramento de dados sensíveis no Sentry | segurança, estabilidade, melhoria do produto | art. 7º, IX | Sentry, Mixpanel | 12 meses |
| 3.5 Dispositivo | fabricante, modelo, versão do Android e do app, id de instalação, identificador de hardware, token de notificação | vincular o aparelho à conta, enviar notificações, executar o apagamento remoto pedido pela Organização | art. 7º, V | Google (Firebase Cloud Messaging) | enquanto o aparelho estiver vinculado + 6 meses |
| 3.6 Comunicações | e-mail, conteúdo da mensagem | e-mails transacionais (convites, avisos, cobranças) | art. 7º, V | Resend | 90 dias |
| 3.7 Registros de acesso | IP, data e hora de acesso | cumprir o Marco Civil e garantir segurança | art. 7º, II | Google Cloud | 6 meses (art. 15 da Lei nº 12.965/2014) |
| 3.8 Mapas | IP e área do mapa requisitada | exibir mapas no app Android | art. 7º, V | MapTiler | não guardamos; o MapTiler segue a própria política |

## 4. Dados de campo: tratamos como operador
Quando uma Organização usa o TerraNode para coletar dados em campo, **ela é a
controladora**: define o que é coletado, para quê e com qual base legal. O
TerraNode trata esses dados somente conforme as instruções da Organização e o
contrato com ela (art. 39 da Lei nº 13.709/2018).

Dados de campo podem incluir:
- localização do aparelho e **trajeto percorrido** durante uma sessão de campo;
- fotos, vídeos e **áudio** gravados no app (que podem captar outras pessoas);
- respostas de formulários e códigos lidos (QR e código de barras);
- dados enviados a integrações (ArcGIS, Google Sheets e Google Drive) e webhooks
  configurados pela Organização;
- dados enviados aos suboperadores da seção 6 quando a Organização usa o
  recurso correspondente: ao Google Cloud (Vertex AI, em São Paulo), o pedido
  de sugestão de estilo, os nomes e tipos das colunas da camada e uma amostra
  limitada dos valores de uma coluna.

**Importante:** aceitar esta Política no app registra que você teve acesso a
ela. Esse aceite não é a autorização para a coleta dos dados de campo; essa
autorização (base legal) é definida pela Organização. Para saber qual é,
fale com a Organização para a qual você coleta dados.

## 5. Permissões do app Android
| Permissão | Quando é usada | Para quê |
|---|---|---|
| Localização precisa e aproximada | ao registrar um ponto ou feição | georreferenciar a coleta |
| Localização em primeiro plano | somente durante uma sessão de campo iniciada por você, com notificação visível | registrar o trajeto da sessão |
| Câmera | ao tirar foto, gravar vídeo ou ler código | anexar mídia e ler QR e código de barras |
| Microfone | ao gravar vídeo com som ou responder a um campo de áudio | áudio do vídeo e respostas em áudio |
| Notificações | após o login | avisos de sincronização e do projeto |
| Sincronização em segundo plano | quando há dados pendentes | enviar a coleta feita offline |

Os dados ficam no aparelho em banco cifrado, separado por usuário, até a
sincronização, e não entram em backups do aparelho.

## 6. Com quem compartilhamos
| Fornecedor | Para quê | País | Suboperador (Anexo I dos Termos) |
|---|---|---|---|
| Google Cloud | servidores, banco de dados, arquivos e sugestões por inteligência artificial (Gemini, no Vertex AI) | Brasil (São Paulo) | sim |
| MapTiler | mapas do app Android | Suíça | não |
| Asaas | pagamentos e NFS-e | Brasil | não |
| Resend | e-mails transacionais | EUA | não |
| Sentry | monitoramento de erros, sem dados pessoais | EUA | não |
| Mixpanel | analytics do site e do produto | EUA | não |
| Google Firebase | notificações no app | EUA | não |
| ViaCEP | endereço a partir do CEP no faturamento | Brasil | não |
| Typeform | formulário da lista de espera do site | União Europeia | não |

Também compartilhamos com autoridades quando a lei exigir e com a Organização,
conforme o contrato.
Os fornecedores que tratam dados de campo em nome da Organização formam a
lista de suboperadores do Anexo I dos Termos de Uso. A inclusão de um novo
suboperador gera nova versão desta Política.

## 7. Transferência internacional
Nossa infraestrutura principal fica no Brasil. Os fornecedores da seção 6
listados abaixo recebem dados no exterior, cada um com o mecanismo do art. 33
da Lei nº 13.709/2018 indicado. Execução de contrato cobre só o necessário para
prestar o serviço que você usa: e-mails da conta, mapa do app e avisos do app.
As cláusulas-padrão são as da Resolução CD/ANPD nº 19/2024, adotadas sem
alteração. O Sentry, nos EUA, não aparece na tabela porque recebe relatórios de
erro configurados para não conter dados pessoais nem o IP.

| Fornecedor | País | Mecanismo |
|---|---|---|
| MapTiler | Suíça | execução de contrato (art. 33, IX, combinado com o art. 7º, V) |
| Typeform | União Europeia | decisão de adequação (art. 33, I; Resolução CD/ANPD nº 32/2026) |
| Resend | EUA | execução de contrato (art. 33, IX, combinado com o art. 7º, V) |
| Mixpanel | EUA | cláusulas-padrão (art. 33, II, b), em formalização com o fornecedor |
| Google Firebase | EUA | execução de contrato (art. 33, IX, combinado com o art. 7º, V) |

## 8. Por quanto tempo guardamos
Os prazos de cada categoria estão na coluna "Retenção" da seção 3. Ao término,
os dados são eliminados ou anonimizados, salvo as hipóteses de conservação do
art. 16 da Lei nº 13.709/2018. Cópias de segurança que contenham dados
eliminados são descartadas em até 7 dias, no ciclo normal de rotação. Os dados
de campo seguem as instruções e o contrato da Organização.

## 9. Segurança
Isolamento de dados entre organizações, criptografia em trânsito, banco local
cifrado no app, armazenamento de mídia em área privada do aparelho, acesso
restrito por perfil. Em caso de incidente de segurança que possa acarretar
risco ou dano relevante, comunicaremos a ANPD e os titulares nos termos do
art. 48 da Lei nº 13.709/2018 (quando formos controladores) ou a Organização
(quando formos operadores), sem demora injustificada e em até 48 horas da
ciência do incidente.

## 10. Seus direitos
Confirmação e acesso, correção, anonimização, bloqueio ou eliminação,
portabilidade, informação sobre compartilhamento, revogação do consentimento
e oposição (art. 18 da Lei nº 13.709/2018).
- **Dados da seção 3:** solicite pelo canal do encarregado (seção 11). A
  confirmação de existência e o acesso em formato simplificado são atendidos
  de imediato; a declaração clara e completa, em até 15 dias do pedido (art.
  19, I e II, da Lei nº 13.709/2018).
- **Dados de campo (seção 4):** a Organização é quem responde. Se você nos
  procurar, encaminharemos o pedido a ela e a apoiaremos no atendimento.
O TerraNode não toma decisões baseadas unicamente em tratamento automatizado
que afetem seus interesses (art. 20 da Lei nº 13.709/2018).
Você também pode reclamar à ANPD.

## 11. Encarregado (DPO)
George Silva — contato@terranode.com.br.

## 12. Crianças e adolescentes
O TerraNode é destinado a uso profissional e não é
direcionado a menores de 18 anos. Se identificarmos dados de crianças ou
adolescentes tratados como controlador, sem o devido fundamento, iremos
eliminá-los.

## 13. Cookies e tecnologias similares
Site: o Mixpanel mede a audiência sem gravar identificador no navegador
(cookies ou `localStorage`) e sem registrar o IP.
Web-App: cookies de sessão e de proteção CSRF, estritamente necessários, e o
Mixpanel, que grava no `localStorage` o identificador interno da conta para
medir o uso do produto (seção 3.4); a coleta automática de cliques e a
gravação de sessão ficam desligadas. O navegador também guarda preferências
locais (tema, layout e buscas recentes), que não são enviadas a nós.
Você pode apagar cookies e `localStorage` nas configurações do navegador; sem
os cookies de sessão não é possível entrar na Web-App. Para se opor à medição
de uso do produto, escreva ao encarregado (seção 11).

## 14. Alterações desta Política
Versão X.Y. Mudanças materiais (nova finalidade, novo compartilhamento,
mudança de base legal) aumentam o X e exigirão novo aceite no app e na
Web-App. Ajustes de redação aumentam o Y e são informados no histórico.

## 15. Legislação e contato
Esta Política é regida pela legislação brasileira, em especial a
Lei nº 13.709/2018 e a Lei nº 12.965/2014. Fica eleito o foro da Comarca de
Florianópolis/SC, ressalvado o direito do consumidor de demandar em seu
domicílio (art. 101, I, da Lei nº 8.078/1990).
