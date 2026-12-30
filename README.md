# Fila A

[![Testes](https://github.com/ryandev777/fila-a/actions/workflows/testes.yml/badge.svg)](https://github.com/ryandev777/fila-a/actions/workflows/testes.yml)

Loja de ingressos para um show fictício, com mapa de lugares e pagamento por Pix em ambiente de testes. Antes de pagar, o cliente vê o palco em 3D e ouve o quarteto do ponto de vista de cada poltrona.

Projeto do desafio técnico Desenvolvedor Front-end Júnior da Juntos se Faz.

![Mapa de lugares, com três poltronas juntas acesas pela busca e a vista do palco a partir delas](docs/mapa.png)

**Objetivo:** mostrar um checkout completo só no front-end, com integração à gateway, validação, tratamento de cada falha e retorno visual de cada resultado.

**Aplicação publicada:** <https://fila-a.pages.dev>, no modo de demonstração.

**Vídeo:** [uma compra na gateway de testes](docs/compra-na-gateway.mp4), com um Pix recusado e outro aprovado. São 47 segundos, sem som.

- [Como executar](#como-executar)
- [Roteiro rápido de avaliação](#roteiro-rápido-de-avaliação)
- [Tecnologias](#tecnologias)
- [Arquitetura](#arquitetura)
- [Integração com a gateway](#integração-com-a-gateway)
- [Fluxo de pagamento](#fluxo-de-pagamento)
- [Erros](#erros)
- [Segurança](#segurança)
- [Interface e acessibilidade](#interface-e-acessibilidade)
- [Palco em 3D](#palco-em-3d)
- [Instalação e uso sem internet](#instalação-e-uso-sem-internet)
- [Testes](#testes)
- [Limites conhecidos](#limites-conhecidos)
- [Itens que não se aplicam](#itens-que-não-se-aplicam)
- [Uso de inteligência artificial](#uso-de-inteligência-artificial)

## Como executar

É preciso ter o Node.js 22.12 ou mais novo.

```bash
git clone https://github.com/ryandev777/fila-a.git
cd fila-a
npm ci
npm run dev
```

A loja abre em <http://localhost:5173>, no modo de demonstração, sem configurar nenhuma chave. A gateway não oferece chave pública, então o único parâmetro que chega ao navegador é o `VITE_GATEWAY_MODE`. O token do modo de testes é secreto, opcional e fica só no proxy local.

### Modo de testes, com a gateway real

1. Copie `.env.example` para `.env.local`. O Git ignora esse arquivo.
2. Preencha:

   ```dotenv
   VITE_GATEWAY_MODE=staging
   GATEWAY_TOKEN=seu-token-de-teste
   ```

3. Rode `npm run dev` de novo.

| Variável            | Valores             | Para que serve                                                                              |
| ------------------- | ------------------- | ------------------------------------------------------------------------------------------- |
| `VITE_GATEWAY_MODE` | `mock` ou `staging` | Escolhe a gateway. Sem valor, vale `mock`.                                                  |
| `GATEWAY_TOKEN`     | token de teste      | Só o `vite.config.ts` lê. Não tem o prefixo `VITE_`, então o Vite não o envia ao navegador. |

Se o modo for `staging` e faltar o token, o servidor não inicia e diz o que preencher. A loja nunca troca de `staging` para `mock` sozinha: um aviso fixo no topo mostra em que modo ela está.

### Outros comandos

| Comando             | O que faz                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------- |
| `npm run build`     | Gera a versão final em `dist`                                                            |
| `npm run preview`   | Serve `dist` em <http://localhost:4173>, com os mesmos cabeçalhos de segurança do deploy |
| `npm run lint`      | Confere o código e as regras entre as camadas                                            |
| `npm run typecheck` | Confere os tipos                                                                         |
| `npm test`          | Roda os testes unitários e de componentes                                                |
| `npm run test:e2e`  | Roda o fluxo completo no navegador                                                       |

### Publicação

A loja está no Cloudflare Pages, que hospeda só os arquivos de `dist`. O envio é manual: um `git push` não atualiza o site. Antes do build, o `.env.local` precisa estar com `VITE_GATEWAY_MODE=mock`, porque o site publicado não tem o proxy.

```bash
npm run build
npx wrangler pages deploy dist --project-name fila-a --branch main
```

Quem já visitou a loja vê o aviso **Atualizar** na visita seguinte ao envio.

Os arquivos de `assets/` mudam de nome quando mudam de conteúdo, então o navegador os guarda por um ano. Os outros arquivos são conferidos a cada visita. Um endereço que não existe responde 404, com a página `404.html`.

## Roteiro rápido de avaliação

1. No palco, clique em **Ouvir da C4** e passe pelas poltronas, de preferência com fone. A vista e o som mudam conforme a fila e o lado. As marcadas como "Seu" já são da pessoa de exemplo.
   Clique em **Ver do seu lugar** para abrir o palco em 3D: arraste para olhar em volta e troque de poltrona pelos botões.
2. Em **Quantos lugares juntos?**, escolha 3 e baixe o valor: o mapa acende o melhor grupo que cabe nele. Também dá para escolher poltrona por poltrona, até 5.
3. Continue. Os dados vêm preenchidos; apague algum para ver a validação.
4. Abra **Bastidores**, no topo, e escolha uma falha, como "Fora do ar". Gere o Pix: a loja explica o problema e guarda o pedido. A falha acontece uma vez só, então a próxima tentativa funciona.
5. Na tela do Pix, use **Simular retorno da gateway** para aprovar, recusar ou expirar. Cancelar é uma ação do cliente.
6. Com o Pix aprovado, baixe o ingresso em PDF. Em **Ingressos**, veja o histórico e troque de pessoa.
7. Embaixo do ingresso, use **Chamar alguém** e abra o link em outra aba, ou veja [um convite pronto](https://fila-a.pages.dev/?lugar=C5&com=C4).

![Bastidores abertos, com uma falha provocada e a loja contando o tempo para tentar de novo](docs/bastidores.png)

## Tecnologias

| Tecnologia                      | Uso                                                                                   |
| ------------------------------- | ------------------------------------------------------------------------------------- |
| React 19, Vite 8 e TypeScript 6 | Base da aplicação, com TypeScript em modo `strict`                                    |
| Tailwind CSS 4                  | Estilos, com cores, fontes, espaços e movimento definidos em `src/views/tokens.css`   |
| React Hook Form e Zod           | Formulário e validação das entradas e das respostas da gateway                        |
| qrcode.react                    | QR Code do Pix e do ingresso                                                          |
| Three.js                        | Desenha o palco em 3D com a placa de vídeo, o que o CSS e o SVG não fazem             |
| React Three Fiber               | Escreve a cena 3D como componentes React, com as mesmas props e o mesmo ciclo de vida |
| vite-plugin-pwa                 | Gera o manifesto e o service worker a partir da lista de arquivos de cada build       |
| Vitest e Testing Library        | Testes de regras, hooks e telas                                                       |
| Playwright e axe-core           | Fluxo completo e acessibilidade no navegador                                          |

O `overrides` do `package.json` atualiza o `glob`, usado pelo `vite-plugin-pwa` só no build, para o `npm audit` ficar sem vulnerabilidades.

Não há biblioteca de componentes, de animação, de áudio nem de PDF. As animações usam CSS, o `ViewTransition` do React e, no 3D, o próprio laço de quadros do React Three Fiber. A música é calculada em `src/models/quartet.ts` e tocada com a Web Audio API, e o PDF é montado em `src/models/pdf.ts`. As ilustrações são SVG feitos para o projeto, e as fontes Sansita e Hanken Grotesk ficam no próprio repositório, com suas licenças em `public/fonts`.

## Arquitetura

Escolhi a arquitetura MVC, adaptada ao React:

| Camada     | Pasta             | Responsabilidade                                                                                                                                 |
| ---------- | ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Model      | `src/models`      | Regras de lugares e preços, posição de cada poltrona na sala, validação, estados do checkout, clientes da gateway, som e PDF. Não importa React. |
| View       | `src/views`       | Componentes e estilos. Recebem dados e ações por props e não fazem requisições.                                                                  |
| Controller | `src/controllers` | Hooks que tratam os eventos, chamam os models e entregam o estado pronto. `useShop` reúne os da compra.                                          |
| Composição | `src/App.tsx`     | Escolhe a tela e liga os controllers às views.                                                                                                   |

No MVC clássico, o controller costuma escolher e atualizar a view. No React, a tela é uma função do estado, então aqui o controller é um hook que devolve estado e ações, e o `App.tsx` escolhe a tela.

O ESLint garante essas fronteiras: models não importam React nem as outras camadas, controllers não importam views, e views só importam tipos dos models.

```text
src/
  models/         regras, tipos, validação e estados
    gateway/      cliente HTTP, gateway de testes, simulador e tipos de erro
  controllers/    checkout, lugares, vista, busca, som, formulário, histórico, convite, bastidores, ingresso,
                  instalação, conexão e versão nova
  views/          uma pasta por tela, mais shared/
    theater/      cena em 3D, baixada só quando vai aparecer
e2e/              testes do fluxo completo
404.html          página de endereço errado
public/_headers   cabeçalhos de segurança e de cache do deploy
```

## Integração com a gateway

Escolhi a gateway da [Juntos se Faz](https://www.juntosefaz.com.br/gateway/docs), no ambiente de testes. A loja usa duas operações da API:

- `POST /payments`, para criar o Pix.
- `POST /payments/:id/approve`, `/decline`, `/cancel` e `/expire`, para simular o retorno.

O código define um contrato, `PaymentGateway`, com duas implementações:

| Modo      | Implementação       | O que acontece                                                                             |
| --------- | ------------------- | ------------------------------------------------------------------------------------------ |
| `staging` | `stagingGateway.ts` | Chama a gateway real de testes, pelo proxy de desenvolvimento do Vite                      |
| `mock`    | `mockGateway.ts`    | Responde no próprio navegador, com o mesmo contrato e o aviso "Demonstração: sem cobrança" |

O código Pix é simulado nos dois modos: nenhum banco o aceita e nada é cobrado. Por isso, o celular que lê o QR Code mostra só o texto do código.

### Por que o navegador não chama a gateway direto

- **A API não aceita outras origens.** Ela não envia cabeçalhos CORS e responde 401 à consulta prévia (`OPTIONS`) que o navegador faz sem token. O navegador bloqueia a chamada.
- **O token é secreto.** Tudo o que vai para o navegador pode ser lido por qualquer visitante.
- **Não há SDK JavaScript oficial** nem chave pública na documentação da gateway.

A solução para desenvolvimento é o proxy do Vite:

```text
navegador
  > http://localhost:5173/gateway-api/payments
  > proxy do Vite, que acrescenta o token
  > https://www.juntosefaz.com.br/gateway/api/v1/payments
```

O proxy é uma configuração do Vite, não um back-end: fica no `vite.config.ts`, só funciona na máquina de quem desenvolve e não faz parte de `dist`. Ele encaminha apenas `POST` para as rotas acima, vindos da própria loja e com até 4 KB, e recusa o resto.

A versão publicada é estática e não tem onde guardar o token. Por isso, ela usa o modo `mock`, identificado na tela, como o desafio orienta para operações que exigem servidor.

### Conferência na gateway real

Em 29/12/2026, com um token de teste e dados inventados, a criação respondeu 201 (`status: pending`, `environment: staging`, `simulated: true`). As ações de aprovar, recusar, cancelar e expirar responderam 200 com o status esperado. As requisições saíram do navegador sem o cabeçalho `Authorization`, e o proxy recusou `/gateway-api/balance` com 404. [O vídeo](docs/compra-na-gateway.mp4) mostra uma compra feita nesse ambiente, com as chamadas no painel Bastidores.

Os testes automatizados não dependem da gateway real.

## Fluxo de pagamento

```text
lugares > dados > revisão > Pix aguardando > resultado
```

O checkout é um reducer com união discriminada (`src/models/checkout.ts`). Uma transição inválida é ignorada.

| Estado                 | Quando                                          | O que o cliente pode fazer                                  |
| ---------------------- | ----------------------------------------------- | ----------------------------------------------------------- |
| Editando               | Escolha dos lugares, dados e revisão            | Avançar, voltar e corrigir, sem perder o que preencheu      |
| Criando                | Pedido enviado à gateway                        | Esperar; as outras ações ficam travadas                     |
| Aguardando             | Pix criado                                      | Copiar o código, ler o QR Code ou cancelar                  |
| Processando ação       | Retorno simulado em andamento                   | Esperar                                                     |
| Aprovado               | A gateway respondeu `approved`                  | Baixar ou compartilhar o ingresso e escolher outros lugares |
| Recusado               | A gateway respondeu `declined`                  | Voltar ao pedido, que continua guardado                     |
| Cancelado              | A gateway respondeu `cancelled`                 | Escolher lugares de novo                                    |
| Expirado               | A gateway respondeu `expired` ou acabou o prazo | Escolher lugares de novo                                    |
| Resultado desconhecido | Sem resposta em 15 segundos ou queda de rede    | Decidir se tenta de novo; nada é repetido sozinho           |
| Erro                   | Qualquer outra falha                            | Ler o motivo e tentar de novo                               |

A gateway de testes não guarda os pagamentos, e a consulta por id não reflete o que aconteceu com eles. Por isso não há consulta periódica: o estado vem da resposta de cada ação. O prazo de 10 minutos é uma regra da loja, contada no navegador.

### Controle das requisições

- **Uma operação por vez.** A trava é síncrona, então clique duplo, Enter repetido ou cancelar durante a aprovação não geram outra chamada.
- **Clique duplo não pula etapa.** O botão da tela nova aparece no lugar do anterior e só aceita clique quando a animação de entrada termina. Assim, dois toques em "Revisar pedido" não geram o Pix antes de o cliente conferir o pedido.
- **Só por ação do cliente.** Nenhum pagamento parte de um efeito do React.
- **Sem repetição automática.** Depois de uma falha, o cliente decide se tenta de novo.
- **Limite de 15 segundos** por chamada, com `AbortController`. Respostas de uma operação anterior são ignoradas.
- **Uma referência nova por tentativa**, conferida na resposta.
- **Até 20 chamadas por minuto**, abaixo das 120 que a gateway aceita.
- **Espera no erro 429.** A loja respeita o `Retry-After`, ou espera 60 segundos quando ele não vem, e mostra a contagem.

## Erros

Cada falha vira um tipo próprio, com título, explicação e próximo passo. Nenhuma mensagem técnica chega à tela.

| Tipo              | Origem                                          | O que a loja faz                                                    |
| ----------------- | ----------------------------------------------- | ------------------------------------------------------------------- |
| Validação         | 400, 413, 422 ou dados inválidos antes do envio | Pede para conferir lugares e dados                                  |
| Autenticação      | 401 ou 403                                      | Avisa que o token falta ou venceu                                   |
| Limite            | 429 ou limite da própria loja                   | Trava o botão e conta o tempo                                       |
| Indisponível      | 500, 503 e outros códigos                       | Explica que o problema não é com os dados                           |
| Rede              | Conexão perdida                                 | Avisa que não dá para saber se o Pix foi criado                     |
| Tempo esgotado    | 15 segundos sem resposta                        | Avisa que não dá para saber se o Pix foi criado e deixa gerar outro |
| Resposta inválida | Vazia, sem JSON ou diferente do pedido          | Descarta a resposta e explica                                       |

Um erro inesperado do próprio código não deixa a página em branco: a loja mostra que parou, diz que nada foi cobrado e oferece **Recarregar a loja**.

Se a falha acontece com o Pix já aberto, ele continua aberto na tela. Os **Bastidores** provocam cada uma dessas falhas no modo de demonstração e listam as chamadas feitas, sem dados pessoais. No modo de testes, só listam as chamadas.

## Segurança

- **Token fora do navegador:** nenhum arquivo de `src` usa o token, e o Git ignora os arquivos `.env` reais. Uma busca nos arquivos do build confirmou que o valor não está lá.
- **Validação nas duas pontas:** o Zod confere o que o cliente digita e o que a gateway responde, incluindo `reference`, `amount`, `id`, `environment` e `simulated`.
- **Tamanho limitado:** nome até 80 caracteres, e-mail até 254 e celular até 20.
- **Preço calculado no model:** o total vem do catálogo, em centavos inteiros, e nunca de um valor lido da tela.
- **Só o necessário:** a loja não pede CPF nem cartão. O celular não é enviado à gateway. Nenhum dado do cliente ou da compra é gravado no navegador, e o lint proíbe `localStorage`, `sessionStorage` e `console`. O service worker guarda só os arquivos da loja.
- **Dados fora do endereço:** se um toque escapa do React durante a troca de tela, o navegador tentaria enviar o formulário sozinho, com nome e e-mail no endereço. O `method="dialog"` anula esse envio, e a CSP também o proíbe.
- **Convite sem dados pessoais:** o link leva só números de poltronas. Ao abrir, a loja confere se elas existem, se o lugar está livre e se é vizinho; se não, ignora o link.
- **Sem código externo:** o lint proíbe `eval` e `dangerouslySetInnerHTML`, e a página não carrega scripts nem fontes de terceiros.
- **Cabeçalhos:** `public/_headers` define uma CSP que parte de `default-src 'none'`, sem `unsafe-inline`, `unsafe-eval` nem outros sites, além de `X-Content-Type-Options`, `Referrer-Policy` e `Permissions-Policy`. O `npm run preview` e os testes no navegador usam esses mesmos cabeçalhos.

A validação no navegador melhora a experiência, mas não protege uma venda real, porque qualquer pessoa pode alterar o que roda na própria máquina.

### O que mudaria em produção

- Um servidor guardaria o token, calcularia o valor e criaria o pagamento.
- O resultado viria da gateway para o servidor, por webhook, e não de botões na tela.
- A reserva dos lugares ficaria no banco de dados, com prazo, para dois clientes não comprarem a mesma poltrona.
- As validações e os limites seriam repetidos no servidor.
- Um serviço de monitoramento me avisaria quando a loja quebrasse para um cliente, sem receber dados pessoais. Hoje o cliente vê uma tela de erro, mas eu não recebo nenhum aviso.
- Os clientes entrariam com uma conta de verdade, e o ingresso teria um código verificável na porta.

## Interface e acessibilidade

<img src="docs/ingresso.png" width="300" alt="Ingresso no celular, com a vista da poltrona comprada, os lugares e o QR Code" />

- **O palco é o fio condutor.** A cortina abre ao entrar, a vista da poltrona cresce no checkout, a cortina fecha conforme o prazo do Pix passa e, no ingresso, o quarteto agradece enquanto a plateia joga rosas.
- **Ouvir do seu lugar:** o som é mais forte e aberto na frente, mais suave e estreito no fundo, e cada instrumento vem do lado certo. Só toca depois do clique e para ao sair do mapa.
- **Lugares juntos:** a busca mostra o melhor grupo de cada fila, começando pelo mais perto do palco e do centro.
- **Chamar alguém para o lado:** o ingresso gera um link que abre o mapa com o lugar vizinho já escolhido e quem chamou sentado ao lado. No celular, o mapa já abre com a poltrona à vista, e o link leva título e imagem para a conversa.
- **Voltar do navegador:** anda uma etapa por vez, sem perder o pedido, e fecha Ingressos e Bastidores. Com o Pix aberto, fica na tela e explica como cancelar.
- **Ingresso em PDF:** traz endereço, horários, lugares, valor e QR Code, com texto que pode ser buscado e lido por leitor de tela.
- **Responsiva a partir de 320 px**, sem rolagem lateral e com o botão de seguir sempre à vista, também com o celular deitado.
- **Bordas e teclado do celular:** os botões ficam fora da barra de gestos e do recorte da tela. Com o teclado aberto, o campo em uso e o botão de seguir continuam visíveis no Android.
- **Teclado:** todo o fluxo funciona sem mouse, com foco visível e levado ao título de cada tela ou ao primeiro campo com erro.
- **Leitores de tela:** campos com rótulo, estados anunciados e poltronas descritas por fila, número e preço.
- **Movimento:** as animações são desligadas quando o sistema pede menos movimento.
- **Medição:** em 29/12/2026, o Lighthouse deu à loja publicada 99 em desempenho no celular e 100 no computador, com 100 em acessibilidade nos dois. No celular simulado, o conteúdo principal apareceu em 0,9 s e nada saiu do lugar durante a carga.

## Palco em 3D

![Vista em tela cheia no celular: o quarteto no palco, a plateia da frente e os botões para trocar de poltrona](docs/vista.png)

Cada uma das 42 poltronas tem a sua vista. No celular, o botão **Ver do seu lugar** abre a tela cheia. A partir de 720 px, a vista em 3D também aparece ao lado do mapa e no cartaz do checkout.

**De onde sai a câmera.** `src/models/auditorium.ts` é a planta da sala: funções puras que transformam a distância da fila e o quanto a poltrona está fora do centro em posição, altura dos olhos e direção do olhar. O som usa a mesma planta, então o que se ouve combina com o que se vê. As views de `src/views/theater` só desenham o que o model calcula.

**O que há na cena.** Tudo é geometria feita no projeto, com as cores de `tokens.css`. Os músicos e a plateia são os mesmos desenhos SVG da loja (`src/views/seating/shapes.ts`), recortados com espessura. Quem comprou antes aparece sentado, e as poltronas escolhidas ficam acesas.

**Quando o 3D não vem.** O SVG original continua por baixo. Ele aparece enquanto o arquivo baixa e assume se faltar WebGL, se o arquivo não chegar ou se o navegador derrubar a placa de vídeo. Os músicos, o som, a troca de poltrona e a escolha continuam funcionando. O ingresso usa sempre o SVG, porque o PDF é gerado a partir dele.

**Desempenho.**

- O 3D fica em um arquivo separado, de 247 kB em gzip, fora do carregamento inicial. No celular, só baixa quando o cliente abre a vista.
- Um quadro só é desenhado quando algo muda. Com a cena parada ou a aba oculta, nada roda.
- A densidade de pixels vai até 2, mesmo em telas com mais.
- As 42 poltronas são três desenhos repetidos pela placa de vídeo, e não 42 objetos.
- Só existe uma cena por vez, e a memória da placa é liberada ao sair.
- A chegada do arquivo não vira animação de tela. O React ignora cliques enquanto prepara uma, e um "Gerar Pix" poderia se perder.

**Acessibilidade.** Um texto descreve cada vista, com a fila, a distância, o lado e quantas pessoas estão na frente. Dá para olhar em volta arrastando, tocando ou com as setas do teclado. Esc, **Fechar** e o Voltar do aparelho fecham a vista. Com menos movimento no sistema, a câmera troca sem viagem e nada se mexe sozinho.

**Versão do Three.js.** Está fixa na 0.182 porque, a partir da 0.183, o React Three Fiber 9 faz o navegador mostrar um aviso de recurso antigo no console.

## Instalação e uso sem internet

A loja é um PWA: pode ser instalada, abre em tela própria e funciona sem internet depois da primeira visita. No Chrome e no Edge, um convite discreto aparece no fim do mapa só quando o navegador oferece a instalação. No iPhone, o caminho é **Compartilhar** e **Adicionar à Tela de Início**.

**O que fica guardado no aparelho.** Só arquivos da própria loja: página, estilos, código, fontes e ícones. O 3D entra depois de aberto pela primeira vez, para não gastar internet de quem não usa. Chamadas à gateway, pagamentos e dados pessoais nunca são guardados.

**Sem internet.** Um aviso no topo diz o que continua funcionando. Na demonstração, a compra vai até o fim, porque o pagamento é simulado no aparelho. No ambiente de testes, dá para escolher os lugares, mas gerar o Pix mostra a mesma falha de conexão de sempre. A loja não troca de modo.

**Versão nova.** O maior risco de um PWA é deixar uma versão antiga presa no aparelho. Por isso:

- a loja procura versão nova ao abrir e sempre que o cliente volta para a aba;
- quando ela termina de baixar, o topo mostra **Atualizar**, só na tela do mapa e nunca durante uma compra;
- nada muda sem o clique. Quem dispensa o aviso recebe a versão nova ao fechar e abrir a loja;
- só recarrega a aba em que o cliente clicou. Um Pix aberto em outra aba continua lá.

O registro está em `src/models/appUpdate.ts`, com a API do navegador. O `vite-plugin-pwa` oferece um registro pronto, mas esse registro recarrega todas as abas que mostraram o aviso, o que poderia derrubar um Pix aberto. Se um dia for preciso retirar o service worker, basta publicar uma versão com `selfDestroying: true` no `vite.config.ts`.

## Testes

```bash
npm test
```

Cobre os models (preços, validação, estados, cliente HTTP, tradução dos erros, busca de lugares, planta da sala, som e PDF), os controllers (trava de envio, tempo esgotado, resposta atrasada e espera do 429) e as telas.

```bash
npx playwright install chromium
npm run test:e2e
```

Cobre, em desktop e celular:

- os quatro resultados do pagamento;
- os erros 401, 429 e 500, o tempo esgotado e a queda de rede;
- o clique duplo, inclusive o que cai na tela seguinte, o fim do prazo e as regras do proxy;
- o Voltar do navegador em cada etapa e o convite, de quem chama a quem recebe;
- os Bastidores, a troca de pessoa e o download do ingresso em PDF;
- o som de cada poltrona e a busca de lugares juntos;
- o palco em 3D: olhar em volta, trocar de poltrona, parar de desenhar quando nada muda, liberar a memória e continuar funcionando sem WebGL;
- o PWA, com dois builds de verdade: instalação, compra sem internet, versão nova que espera o clique, Pix aberto em outra aba e o que fica guardado;
- o endereço errado, inclusive para quem já visitou a loja, e o `robots.txt`;
- o celular deitado, o teclado aberto, as bordas do aparelho e o erro inesperado de tela;
- a compra só com o teclado (desktop) e a acessibilidade das telas em 320, 768 e 1280 px, com o axe.

Os mesmos testes rodam no Firefox e no WebKit, o motor do Safari, em formato de computador e de iPhone:

```bash
npx playwright install firefox webkit
npm run test:e2e:outros
```

O `playwright install` baixa os navegadores e só é necessário uma vez. Os testes sobem os próprios servidores e interceptam a rede, então não precisam de token. Rodam dois por vez, porque o 3D é desenhado pelo processador, e todos os testes juntos levam de 2 a 5 minutos.

O GitHub Actions está configurado em `.github/workflows/testes.yml` para rodar lint, tipos, testes, build e o fluxo no navegador a cada envio para a `main` e a cada pull request.

## Limites conhecidos

- **A reserva só existe no navegador.** Compras novas e lugares ocupados por elas somem ao recarregar a página.
- **As pessoas de exemplo são fictícias.** Rita, Caio e Lia, com seus históricos, ficam em `src/models/visitors.ts`. Não há login.
- **O ingresso é de demonstração.** O QR Code traz os dados do show e um código, sem dados pessoais, e não vale entrada.
- **"Compartilhar" depende do aparelho.** O botão só aparece quando o navegador aceita enviar arquivos PDF. O envio por e-mail a partir da loja exigiria um servidor.
- **A imagem do link aponta para o site publicado.** Ela só aparece nas conversas depois do envio para `fila-a.pages.dev`.
- **O endereço é inventado**, como o show, a sala e as pessoas.
- **O convite não reserva o lugar.** Sem servidor, a poltrona continua livre até alguém comprar.
- **O Avançar do navegador não muda de etapa.** Só os botões da loja avançam, porque conferem os dados.
- **O navegador decide quando oferecer a instalação.** Não dá para provocar o convite, e o Safari não tem esse recurso.
- **O `npm run preview` também instala o service worker** em `localhost:4173`. Outro projeto na mesma porta pode mostrar a Fila A até os dados do site serem limpos no navegador.
- **O 3D depende do aparelho.** Os testes usam WebGL por software. Falta medir a fluidez em celulares reais.
- **Faltam aparelhos reais.** Os testes passam no Chromium e no WebKit, o motor do Safari. No Firefox, passa tudo o que não depende de 3D nem de som, porque a máquina em que os testes rodaram não oferece esses recursos a esse navegador. Falta conferir em iPhone e Android de verdade e com leitores de tela.

## Itens que não se aplicam

O desafio pede a solução sem back-end, então estes itens da lista de entrega não existem neste projeto:

| Item                            | Situação                                                            |
| ------------------------------- | ------------------------------------------------------------------- |
| Configuração de banco de dados  | Não se aplica                                                       |
| Swagger UI e teste da API local | Não se aplica; a API usada é a da gateway, com documentação própria |
| Link da API hospedada           | Não se aplica                                                       |

## Uso de inteligência artificial

**Ferramenta:** usei o Claude Code, da Anthropic, com instruções extras para código enxuto, direção visual e testes escritos antes do código.

| Etapa              | O que a IA fez                                                                                                                                                                 | O que eu decidi                                                                                                                                                                                                                                                                        |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Planejamento       | Leu o desafio e a documentação da gateway e propôs ideias, telas e etapas                                                                                                      | Defini os requisitos, a arquitetura MVC e as regras do projeto. Rejeitei a primeira ideia, uma loja de pôsteres, e escolhi a de ingressos                                                                                                                                              |
| Interface          | Escreveu os componentes, os estilos e as ilustrações, e revisou capturas em 320, 768 e 1280 px                                                                                 | Pedi o Tailwind, o QR Code no Pix e no ingresso, a máscara e o limite nos campos, as pessoas de exemplo com histórico, o ingresso em PDF com endereço e mais animações. Entre as ideias propostas pela IA, escolhi o som por poltrona, a busca de lugares juntos, o Voltar e o convite |
| Regras e gateway   | Escreveu os models, os controllers, o cliente HTTP, o simulador e o proxy                                                                                                      | Defini as regras de segurança e de controle das requisições                                                                                                                                                                                                                            |
| Testes             | Escreveu e rodou os testes e conferiu a gateway real com o token que eu configurei. Também gravou o vídeo, com um roteiro automático                                           | Defini quais cenários os testes deviam cobrir                                                                                                                                                                                                                                          |
| Documentação e Git | Escreveu este README e sugeriu a divisão e as mensagens dos commits                                                                                                            | Fiz todos os commits e escolhi a Cloudflare para a publicação                                                                                                                                                                                                                          |
| 3D, PWA e celular  | Definiu a ordem do trabalho e, sozinha, em uma cópia separada, escreveu o código, os testes e os textos desta parte. Depois, em outra sessão, revisou tudo e repetiu os testes | Pedi o palco em 3D visto da poltrona, o PWA e as melhorias no celular, liberei o uso de bibliotecas e escolhi rodar esta parte na nuvem                                                                                                                                                |

**Finalidade:** usei a IA para acelerar a implementação e ampliar a cobertura de testes e de casos de falha.

**Validação feita pela IA:** testes automatizados, tipos, lint, axe, leitura dos QR Codes gerados, medição do limite do proxy e busca pelo token no build. Dois exemplos de defeitos que essa validação encontrou, cada um com teste e correção:

- na conferência com a gateway real, um clique em "Aprovar" não foi enviado, porque cliques feitos logo após a abertura do Pix se perdiam;
- nos testes no WebKit, dois toques rápidos em "Revisar pedido" geravam o Pix antes de o cliente conferir o pedido. Esse defeito existia desde a primeira versão.

### Método de trabalho

**Desenvolvimento assistido por IA.** Defini os requisitos, a arquitetura e as regras, escolhi entre as propostas e pedi mudanças ao longo do projeto. A IA escreveu o código em partes pequenas e indicou os arquivos e a mensagem de cada commit. Fiz todos os commits e autorizei cada publicação.

**MCP (Model Context Protocol).** É o padrão que liga a IA a ferramentas externas. Neste projeto, a IA usou MCP para:

- abrir o navegador e ler o desafio e as documentações da gateway e da Cloudflare;
- desenhar na conversa o esboço das telas, antes de existir código;
- iniciar e acompanhar a sessão na nuvem que fez o 3D, o PWA e as melhorias no celular.

A loja não depende de nenhum MCP, e o token da gateway não passou por nenhum deles. Os testes no navegador usam o Playwright, sem MCP.

**TDD.** A regra foi escrever o teste antes do código e vê-lo falhar pelo motivo certo. Ela valeu para preços, limites, validação, estados do checkout, gateway e correção de defeitos. Um exemplo é o teste "com os Bastidores abertos, o Esc fecha só a vista", em `e2e/vista.spec.ts`: ele reproduziu o defeito antes da correção. Aparência e animações não seguiram TDD e foram conferidas em capturas de tela.

**DDD, só em parte.** O projeto usa algumas ideias do Domain-Driven Design:

- **Linguagem do assunto:** o código fala de poltrona (`Seat`), fila (`Row`), convite (`Invite`) e pagamento (`Payment`), como a tela.
- **Domínio isolado:** as regras ficam em `src/models`, sem React, e o ESLint garante isso.
- **Tradução na fronteira:** `stagingGateway.ts` confere a resposta da API e a converte para os tipos da loja. O resto do código não conhece o formato da gateway.
- **Estados explícitos:** o checkout é uma união de estados, então não existe, por exemplo, um pagamento aprovado sem pagamento.

Não há agregados nem repositórios. Com um fluxo só e sem banco de dados, eles seriam código sem uso.

### Como revisei o código

Testei a compra à mão e notei que o QR Code não aparecia no ingresso. Também li o Pix com o meu celular e vi que o celular só copiava o texto do código simulado. O QR Code entrou no ingresso, e o README passou a explicar que nenhum banco aceita esse código. No VS Code, encontrei um erro de tipos em `node:fs/promises`, corrigido com a separação do `tsconfig`.
