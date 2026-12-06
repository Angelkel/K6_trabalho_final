# 🚀 Projeto de Testes de Performance com Grafana k6

Projeto desenvolvido como trabalho final da disciplina de Automação de
Testes de Performance, utilizando **Grafana k6** para executar testes de
carga na API de e-commerce.

O objetivo é aplicar os conceitos estudados nas aulas, configurar
diferentes modelos de carga, validar as respostas da API e coletar
métricas que permitam analisar seu comportamento durante os testes.

------------------------------------------------------------------------

## 📌 Sumário

1.  [Tecnologias e ferramentas](#-tecnologias-e-ferramentas)
2.  [Estrutura do projeto](#-estrutura-do-projeto)
3.  [Configuração do ambiente](#-configuração-do-ambiente)
4.  [Primeiro teste com k6](#-primeiro-teste-com-k6)
5.  [Variáveis de ambiente](#-variáveis-de-ambiente)
6.  [Checks](#-checks-validações)
7.  [Geração dinâmica de dados
    únicos](#-geração-dinâmica-de-dados-únicos)
8.  [Massa de dados externa com
    SharedArray](#-massa-de-dados-externa-com-sharedarray)
9.  [Autenticação e reutilização de
    token](#-autenticação-e-reutilização-de-token-jwt)
10. [Função setup()](#-função-setup)
11. [Think Time](#-think-time-tempo-de-espera)
12. [Thresholds](#-thresholds-limites-de-desempenho)
13. [Modelo de carga fechado: Ramp-up e
    Ramp-down](#-modelo-de-carga-fechado-ramp-up-e-ramp-down)
14. [Modelo de carga aberto](#-modelo-de-carga-aberto)
15. [Métricas personalizadas](#-métricas-personalizadas-custom-metrics)
16. [Modularização dos testes](#-modularização-dos-testes)
17. [Web Dashboard e relatório HTML](#-web-dashboard-e-relatório-html)

------------------------------------------------------------------------

## 🧰 Tecnologias e ferramentas

-   **Grafana k6:** ferramenta utilizada para execução dos testes de
    performance.
-   **JavaScript:** linguagem utilizada para escrever os scripts de
    teste.
-   **Visual Studio Code:** editor utilizado no desenvolvimento.
-   **API de e-commerce:** aplicação utilizada como sistema-alvo dos
    testes.
-   **JSON:** formato utilizado para armazenar a massa de dados externa.

------------------------------------------------------------------------

## 📁 Estrutura do projeto

``` text
K6_trabalho_final/
│
├── data/
│   └── usuarios.json
│
├── helpers/
│   └── requests/
│       └── cadastrar-usuario.js
│
├── tests/
│   ├── primeiro-teste.js
│   ├── cadastro-usuario.js
│   ├── cadastro-usuario-aberto.js
│   └── reutilizar-token.js
│
├── results/
│   └── relatorio-cadastro.html
│
├── evidencias/
│   ├── dashboard-execucao.png
│   ├── dashboard-execucao2.png
│   ├── dashboard-execucao3.png
│   ├── modelo-fechado.png
│   ├── modelo-aberto.png
│   └── reutilizacao-token.png
│
├── .gitignore
└── README.md
```

**Responsabilidade das pastas:**

-   `data/`: contém arquivos externos com dados utilizados pelos testes.
-   `helpers/requests/`: contém funções responsáveis por executar
    requisições que podem ser reutilizadas.
-   `tests/`: contém os scripts de teste do k6.
-   `results/`: armazena os relatórios gerados pelo k6.
-   `evidencias/`: contém capturas de tela das execuções e do Web Dashboard.
-   `.gitignore`: define arquivos e pastas que não devem ser enviados ao GitHub.

------------------------------------------------------------------------

## ⚙️ Configuração do ambiente

Antes de executar os testes, é necessário:

1.  Ter o Node.js instalado para executar a API, conforme as instruções
    do repositório da aplicação.
2.  Instalar as dependências da API.
3.  Iniciar a API localmente.
4.  Ter o Grafana k6 instalado e disponível no terminal.
5.  Abrir o projeto no Visual Studio Code.

A API utilizada neste projeto está configurada localmente com o endereço
padrão:

``` text
http://localhost:3000
```

Para verificar se a aplicação está disponível, pode ser utilizado o
endpoint:

``` text
GET /status
```

------------------------------------------------------------------------

## 🧪 Primeiro teste com k6

**Arquivo:** `tests/primeiro-teste.js`

Foi criado um primeiro script para validar a comunicação entre o k6 e a
API de e-commerce, realizando uma requisição HTTP GET para o endpoint
`/status`.

**Conceitos aplicados:**

-   Importação do módulo `k6/http`.
-   Configuração de usuários virtuais (VUs) e iterações.
-   Utilização da função principal `export default`.
-   Execução de uma requisição GET.
-   Validação da resposta com `check()`.

Esse teste inicial permite verificar se a API está acessível e se o
script consegue executar uma requisição e validar sua resposta.

**Comando de execução:**

``` bash
k6 run tests/primeiro-teste.js
```

------------------------------------------------------------------------

## 🌎 Variáveis de ambiente

**Onde foram aplicadas:**

-   `tests/primeiro-teste.js`
-   `tests/cadastro-usuario.js`
-   `tests/cadastro-usuario-aberto.js`
-   `tests/reutilizar-token.js`

Foi utilizada a variável de ambiente `__ENV.BASE_URL` para definir o
endereço da API durante a execução dos testes.

No código, também foi definido um endereço padrão por meio do operador
`||`. Assim, se `BASE_URL` não for informada na execução, o script
utiliza `http://localhost:3000`.

**Exemplo de implementação:**

``` javascript
const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
```

**Comando para executar informando a variável:**

``` bash
k6 run --env BASE_URL=http://localhost:3000 tests/primeiro-teste.js
```

**Objetivo:** permitir executar os mesmos scripts apontando para
diferentes ambientes, sem precisar alterar diretamente o endereço da API
no código.

------------------------------------------------------------------------

## ☑️ Checks (validações)

**Onde foram aplicados:**

-   `tests/primeiro-teste.js`
-   `tests/cadastro-usuario.js`
-   `tests/reutilizar-token.js`
-   `tests/cadastro-usuario-aberto.js`

O recurso `check()` do k6 é utilizado para verificar se a resposta de
uma requisição atende às condições esperadas.

Nos testes de cadastro, por exemplo, é validado se a API retorna o
status HTTP `201`. No teste de autenticação, são verificadas as
respostas do login, a geração do token e a consulta do usuário
autenticado.

**Exemplo de implementação:**

``` javascript
check(response, {
    'Cadastro retornou HTTP 201': (r) => r.status === 201,
});
```

**Objetivo:** verificar se as requisições estão retornando as respostas
esperadas durante a execução do teste.

> **Diferença entre Checks e Thresholds:** os checks validam condições
> específicas das respostas. Os thresholds definem critérios de
> desempenho que precisam ser atendidos ao final da execução.

------------------------------------------------------------------------

## 🔐 Geração dinâmica de dados únicos

**Arquivo principal:** `tests/cadastro-usuario.js`

Foi implementada a geração dinâmica de e-mails para os cadastros
realizados no endpoint `POST /auth/register`.

O e-mail é formado a partir de informações que variam durante a
execução:

-   `exec.vu.idInTest`: identificador do usuário virtual no teste.
-   `exec.vu.iterationInInstance`: identificador da iteração do usuário
    virtual na instância.
-   `Date.now()`: timestamp em milissegundos.

**Exemplo de implementação:**

``` javascript
const emailUnico = `${usuario.emailPrefix}_${exec.vu.idInTest}_${exec.vu.iterationInInstance}_${Date.now()}@teste.com`;
```

O valor gerado é utilizado no campo `email` do payload enviado à API.

**Objetivo:** evitar a repetição de e-mails e reduzir conflitos de
cadastro durante as execuções do teste.

------------------------------------------------------------------------

## 🗃️ Massa de dados externa com SharedArray

**Arquivo de teste:** `tests/cadastro-usuario.js`\
**Arquivo de dados:** `data/usuarios.json`

Foi implementada a leitura de uma massa de dados externa no formato JSON
utilizando o recurso `SharedArray` do k6.

O arquivo `usuarios.json` contém registros com informações que servem
como base para a criação dos usuários. Durante a execução, o teste
seleciona aleatoriamente um registro e utiliza seus dados para montar o
payload de cadastro.

O e-mail recebe identificadores dinâmicos adicionais para evitar
duplicidade.

**Exemplo de implementação:**

``` javascript
import { SharedArray } from 'k6/data';

const usuarios = new SharedArray('usuarios', function () {
    return JSON.parse(open('../data/usuarios.json'));
});
```

A seleção de um registro é realizada no teste principal:

``` javascript
const usuario = usuarios[Math.floor(Math.random() * usuarios.length)];
```

**Objetivo:** manter a massa de dados separada do código do teste,
facilitar sua manutenção e permitir reutilizar os dados durante a
execução.

------------------------------------------------------------------------

## 🔑 Autenticação e reutilização de token JWT

**Arquivo:** `tests/reutilizar-token.js`

Foi implementado um fluxo de autenticação utilizando o endpoint
`POST /auth/login`.

Após realizar o login, o script extrai o token JWT recebido na resposta
JSON e o reutiliza no cabeçalho `Authorization`, com o formato `Bearer`,
para acessar o endpoint protegido `GET /auth/me`.

**Etapas do fluxo:**

1.  Enviar as credenciais para o endpoint de login.
2.  Validar se o login retornou HTTP 200.
3.  Extrair o token JWT da resposta.
4.  Verificar se o token foi gerado.
5.  Enviar o token no cabeçalho `Authorization: Bearer`.
6.  Consultar os dados do usuário autenticado.
7.  Validar o status da consulta e a identidade do usuário.

**Exemplo de reutilização do token:**

``` javascript
const token = loginResponse.json('token');

const authHeaders = {
    headers: {
        Authorization: `Bearer ${token}`,
    },
};

const userResponse = http.get(`${BASE_URL}/auth/me`, authHeaders);
```

**Objetivo:** simular um fluxo em que uma informação recebida em uma
requisição é utilizada em uma requisição posterior, como ocorre em
aplicações que utilizam autenticação por token.

------------------------------------------------------------------------

## 🚦 Função setup()

**Arquivo:** `tests/reutilizar-token.js`

A função `setup()` é executada uma única vez antes do início das
iterações do teste. Ela permite preparar dados que serão compartilhados
com a função principal `default`.

Neste projeto, a função foi utilizada para realizar o login e obter o
token de autenticação antes da consulta ao endpoint protegido.

**Como foi implementada:**

1.  A função `setup()` envia as credenciais para o endpoint
    `POST /auth/login`.
2.  Valida se o login retornou HTTP 200.
3.  Extrai o token JWT da resposta.
4.  Verifica se o token foi gerado corretamente.
5.  Retorna o token em um objeto.
6.  A função `default` recebe esse objeto como parâmetro e utiliza o
    token para acessar `GET /auth/me`.

**Fluxo simplificado:**

``` javascript
export function setup() {
    // Realiza o login e obtém o token
    const token = loginResponse.json('token');

    // Disponibiliza o token para a função default
    return { token: token };
}

export default function (data) {
    const token = data.token;

    // Utiliza o token na requisição autenticada
}
```

**Objetivo:** executar a preparação uma única vez antes das iterações e
disponibilizar os dados retornados para as funções do teste.

------------------------------------------------------------------------

## ⏱️ Think Time (tempo de espera)

**Onde foi aplicado:**

-   `tests/cadastro-usuario.js`
-   `tests/reutilizar-token.js`

Think Time representa o intervalo de espera entre ações realizadas por
um usuário virtual. No k6, a função `sleep()` é utilizada para simular
esse tempo de pausa.

**Como foi implementado:**

-   Em `cadastro-usuario.js`, foi utilizado `sleep(1)` para adicionar
    uma pausa de 1 segundo entre as iterações de cadastro.
-   Em `reutilizar-token.js`, foi utilizado `sleep(0.5)` para adicionar
    uma pausa de meio segundo antes da consulta dos dados do usuário
    autenticado.

**Exemplo de implementação:**

``` javascript
import { sleep } from 'k6';

// Aguarda 1 segundo antes da próxima iteração
sleep(1);
```

**Objetivo:** simular intervalos entre ações dos usuários virtuais,
tornando o fluxo de execução mais próximo de uma interação de usuário.

**Observação:** o script de modelo aberto utiliza o executor
`constant-arrival-rate` e não inclui `sleep()` no fluxo de iteração,
para não interferir na taxa de chegada configurada.

------------------------------------------------------------------------

## 🎯 Thresholds (limites de desempenho)

**Onde foram aplicados:**

-   `tests/cadastro-usuario.js`
-   `tests/cadastro-usuario-aberto.js`

Thresholds são critérios definidos para determinar se o teste atende aos
limites de desempenho estabelecidos. Diferentemente dos checks, que
validam condições das respostas, os thresholds avaliam métricas
coletadas durante a execução.

Neste projeto, foram configurados dois limites:

  -----------------------------------------------------------------------
  Métrica                 Threshold               Objetivo
  ----------------------- ----------------------- -----------------------
  `http_req_duration`     `p(95)<400`             Manter o percentil 95
                                                  do tempo de resposta
                                                  abaixo de 400 ms

  `http_req_failed`       `rate<0.01`             Manter a taxa de
                                                  requisições com falha
                                                  abaixo de 1%
  -----------------------------------------------------------------------

**Exemplo de implementação:**

``` javascript
export const options = {
    thresholds: {
        http_req_duration: ['p(95)<400'],
        http_req_failed: ['rate<0.01'],
    },
};
```

**Objetivo:** estabelecer critérios mensuráveis para avaliar o
desempenho e a confiabilidade da API durante os testes de carga.

------------------------------------------------------------------------

## 🔒 Modelo de carga fechado: Ramp-up e Ramp-down

**Arquivo:** `tests/cadastro-usuario.js`

O modelo de carga fechado controla a quantidade de usuários virtuais
(VUs) ativos durante o teste. Os usuários virtuais executam suas
iterações e, ao terminá-las, iniciam novas iterações enquanto
permanecerem ativos.

Foi utilizada a configuração `stages` do k6 para controlar as etapas de
aumento, permanência e redução da quantidade de VUs.

**Conceitos aplicados:**

-   **Ramp-up:** aumento gradual da quantidade de usuários virtuais.
-   **Permanência (hold):** manutenção da quantidade configurada de VUs
    durante determinado período.
-   **Ramp-down:** redução gradual da quantidade de usuários virtuais
    até o encerramento do teste.

**Configuração implementada:**

  Etapa               Duração   Quantidade de VUs
  ------------- ------------- -------------------
  Ramp-up         10 segundos            0 até 10
  Permanência     20 segundos           Mantém 10
  Ramp-down       10 segundos            10 até 0

**Exemplo de implementação:**

``` javascript
export const options = {
    stages: [
        { duration: '10s', target: 10 },
        { duration: '20s', target: 10 },
        { duration: '10s', target: 0 },
    ],
};
```

**Duração configurada:** 40 segundos.

**Objetivo:** simular uma carga em que a quantidade de usuários ativos é
controlada por etapas, observando o comportamento da API conforme a
carga aumenta, permanece estável e diminui.

------------------------------------------------------------------------

## 📈 Modelo de carga aberto

**Arquivo:** `tests/cadastro-usuario-aberto.js`

O modelo de carga aberto controla a taxa de chegada das iterações, em
vez de controlar diretamente uma quantidade fixa de usuários virtuais. O
k6 agenda o início de novas iterações conforme a taxa configurada.

Foi utilizado o executor `constant-arrival-rate`, que permite definir
uma taxa constante de início de iterações durante um período.

**Configuração implementada:**

  Parâmetro           Configuração
  ------------------- -------------------------
  Executor            `constant-arrival-rate`
  Rate                5 iterações por segundo
  Time unit           1 segundo
  Duration            40 segundos
  Pre-allocated VUs   2
  Max VUs             5

**Significado dos parâmetros:**

-   `rate`: quantidade de iterações que o k6 tenta iniciar por
    intervalo.
-   `timeUnit`: intervalo utilizado como referência para a taxa.
-   `duration`: duração da execução do cenário.
-   `preAllocatedVUs`: quantidade de VUs reservados antes do início do
    teste.
-   `maxVUs`: limite máximo de VUs que podem ser utilizados pelo
    executor.

**Objetivo:** simular uma carga baseada na chegada de novas iterações
por unidade de tempo, independentemente de uma quantidade fixa de
usuários ativos. Na configuração atual, o cenário está programado para
iniciar 5 iterações por segundo durante 40 segundos. A quantidade efetiva
de iterações concluídas pode variar conforme a execução e as condições
do ambiente.

**Observação:** no modelo aberto utilizado, não foi adicionado `sleep()`
ao fluxo da iteração, para não interferir na taxa de chegada
configurada.

------------------------------------------------------------------------

## 📊 Métricas personalizadas (Custom Metrics)

**Arquivo:** `tests/cadastro-usuario.js`\

As métricas personalizadas permitem acompanhar informações específicas
das requisições durante a execução dos testes, complementando as
métricas padrão disponibilizadas pelo k6.

Foram implementados quatro tipos de métricas: `Trend`, `Counter`, `Rate`
e `Gauge`.

  -----------------------------------------------------------------------------
  Métrica                 Objetivo                Identificador no projeto
  ----------------------- ----------------------- -----------------------------
  Trend                   Registrar os tempos de  `cadastroUsuarioDuration`
                          resposta                

  Counter                 Contabilizar os         `contadorCadastro`
                          cadastros realizados    

  Rate                    Registrar a proporção   `cadastroUsuarioFailed`
                          de cadastros com falha  

  Gauge                   Registrar o tamanho do  `cadastroUsuarioBodyLength`
                          corpo da resposta       
  -----------------------------------------------------------------------------

### 📉 Trend

Utilizada para registrar o tempo de resposta da requisição de cadastro.

``` javascript
const cadastroUsuarioDuration = new Trend('cadastro_usuario_duration');

// Registra o tempo de resposta
cadastroUsuarioDuration.add(response.timings.duration);
```

**Objetivo:** acompanhar a duração das requisições e permitir a análise
de valores como média, mínimo, máximo e percentis.

### 🔢 Counter

Utilizada para contabilizar a quantidade de cadastros realizados.

``` javascript
const contadorCadastro = new Counter('contador_cadastro');

// Incrementa o contador a cada cadastro
contadorCadastro.add(1);
```

**Objetivo:** acompanhar o volume de cadastros executados durante o
teste.

### 🚨 Rate

Utilizada para identificar a proporção de cadastros que apresentaram
falha.

``` javascript
const cadastroUsuarioFailed = new Rate('cadastro_usuario_failed');

// Registra se o cadastro falhou
cadastroUsuarioFailed.add(response.status !== 201);
```

**Objetivo:** acompanhar a proporção de respostas consideradas falhas.
Neste teste, uma resposta diferente de HTTP 201 é registrada como falha.

### 📏 Gauge

Utilizada para registrar o tamanho do corpo (*body*) da resposta
retornada pela API.

``` javascript
const cadastroUsuarioBodyLength = new Gauge('cadastro_usuario_body_length');

// Registra o tamanho do body da resposta
cadastroUsuarioBodyLength.add(response.body.length);
```

**Objetivo:** acompanhar o valor mais recente registrado para o tamanho
do corpo da resposta, além dos valores mínimo e máximo apresentados no
resumo da métrica.

------------------------------------------------------------------------

## 🧩 Modularização dos testes

**Arquivo da função:** `helpers/requests/cadastrar-usuario.js`\
**Arquivo que utiliza a função:** `tests/cadastro-usuario.js`\
**Referência da aula:** Aula 09 --- aproximadamente 1:50:25 a 2:18:46.

A modularização consiste em separar responsabilidades do código em
arquivos específicos, facilitando a organização, manutenção e
reutilização de funções.

Neste projeto, a requisição POST de cadastro foi extraída do teste
principal e colocada em um arquivo separado.

### 1. Função modularizada

No arquivo `helpers/requests/cadastrar-usuario.js`, foi criada a função
`cadastrarUsuario`, responsável por executar a requisição POST para
`/auth/register` e retornar a resposta da API.

``` javascript
import http from 'k6/http';

// Função responsável por realizar o cadastro do usuário
export default function cadastrarUsuario(baseUrl, payload, headers) {
    const response = http.post(
        `${baseUrl}/auth/register`,
        JSON.stringify(payload),
        headers
    );

    return response;
}
```

### 2. Importação no teste principal

No arquivo `tests/cadastro-usuario.js`, a função é importada por meio do
caminho relativo:

``` javascript
import cadastrarUsuario from '../helpers/requests/cadastrar-usuario.js';
```

### 3. Utilização da função

O teste principal chama a função modularizada e recebe a resposta para
continuar realizando as validações e registrando as métricas:

``` javascript
const response = cadastrarUsuario(BASE_URL, payload, headers);
```

**Objetivo:** manter a responsabilidade de executar a requisição em um
módulo separado, enquanto o teste principal continua responsável por
preparar os dados, controlar o fluxo, validar a resposta e alimentar as
métricas.


------------------------------------------------------------------------

## 📊 Web Dashboard e relatório HTML

O Web Dashboard do k6 foi utilizado para acompanhar a execução dos testes em tempo real e gerar um relatório HTML para consulta posterior.

O dashboard ao vivo e o relatório HTML possuem finalidades diferentes:

- **Dashboard ao vivo:** apresenta gráficos e métricas enquanto o teste está em execução.
- **Relatório HTML:** arquivo exportado ao final da execução, que pode ser aberto posteriormente no navegador.

**Configuração utilizada:** terminal PowerShell do Visual Studio Code.

As variáveis devem ser configuradas no mesmo terminal em que o comando `k6 run` será executado. Caso seja aberto outro terminal, será necessário configurá-las novamente.

```powershell
$env:K6_WEB_DASHBOARD="true"
$env:K6_WEB_DASHBOARD_EXPORT="results/relatorio-cadastro.html"
$env:K6_WEB_DASHBOARD_PERIOD="2s"
$env:K6_WEB_DASHBOARD_PORT="5665"
```

**Comando de execução:**

```powershell
k6 run tests/cadastro-usuario.js
```

Durante a inicialização, o k6 disponibiliza no terminal o endereço do dashboard. Neste projeto, o endereço utilizado é:

```text
http://127.0.0.1:5665
```

Para visualizar o dashboard dentro do Visual Studio Code, abrir a Paleta de Comandos (`Ctrl + Shift + P`), selecionar **Simple Browser: Show** e informar o endereço acima. O teste precisa continuar em execução para acompanhar os dados em tempo real.

**Relatório HTML exportado:**

Ao final da execução, o relatório é salvo em:

```text
results/relatorio-cadastro.html
```

O arquivo pode ser aberto no navegador ou pelo explorador de arquivos do VS Code. Para verificar sua existência no PowerShell, utilizar:

```powershell
Test-Path .\results\relatorio-cadastro.html
```

O comando deve retornar `True` quando o arquivo estiver presente.

**Objetivo:** acompanhar visualmente as métricas durante a execução e manter um relatório HTML para consulta e evidência do teste.

**Observação:** os valores das métricas podem variar entre execuções, conforme as condições do ambiente e a carga aplicada. Por isso, este README descreve a configuração e a forma de execução, sem fixar resultados numéricos de uma execução específica.

------------------------------------------------------------------------

## 📚 Referências de estudo

-   Aulas da disciplina PGATS --- Automação de Testes de Performance.
-   Aula 07: estrutura de scripts k6, Think Time, Checks, Thresholds e
    stages.
-   Aula 08: dados dinâmicos, autenticação, variáveis de ambiente,
    `setup()` e `SharedArray`.
-   Aula 09: métricas personalizadas, modelos de carga, Web Dashboard e
    modularização.
