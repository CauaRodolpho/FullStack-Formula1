# ApexMetrics — Formula One Insights

Aplicação de portfólio para explorar classificação de pilotos, equipes e calendário da Fórmula 1. Interface Angular com API Node/Express, inspirada em painéis de automobilismo.

Projeto de desenvolvimento júnior com foco em consumo de APIs, contratos TypeScript, estados de interface e separação de responsabilidades. Não utiliza telemetria ao vivo nem exige autenticação própria.

## Deploy na Vercel

O repositório está configurado para **um único projeto Vercel**, importado pela raiz, com preset **Other** e Node.js **24.x**. O frontend é estático e a API Express roda como função Node na mesma origem.

Consulte o [guia de deploy](docs/DEPLOY_VERCEL.md) e a [análise técnica para o portfólio](docs/ANALISE_PORTFOLIO.md).

```powershell
npm run build:vercel
npm run test:vercel
```

Esses comandos pressupõem as dependências instaladas na raiz, em `Frontend` e em `Backend`. A configuração está em `vercel.json`; não selecione apenas uma das subpastas ao importar. A publicação na conta Vercel ainda precisa ser realizada e validada em Preview.

## Funcionalidades

- Landing page na rota inicial, com apresentação do projeto, prévia real e acesso ao painel em `/dashboard`.
- Dashboard com líderes, classificação e próximo GP.
- Busca de pilotos, perfil selecionável e comparação de pontos entre companheiros.
- Equipes com ficha técnica, pilotos, carros e logos locais das 11 equipes de 2026.
- Perfis de pilotos e equipes compartilháveis pela URL (`?driver=` e `?team=`).
- Comparações de pontos calculadas com a classificação, sem índices de desempenho fictícios nas páginas de pilotos e equipes.
- Calendário selecionável com traçados dos 23 circuitos, programação real, sessões sprint e contagem regressiva.
- Gráficos históricos com resultados reais de corridas e sprints, legenda e tabela acessível.
- Preferências locais: perfil, favoritos, tamanho da fonte, contraste ampliado e fuso da programação.
- Layout para desktop e celular, navegação por teclado e respeito a movimento reduzido.
- API com cache, validação de temporada, timeout e deduplicação de consultas externas.
- Dashboard parcial quando uma das fontes fica indisponível.

## Executar localmente

Requer Node.js 24 e npm. Em dois terminais:

```powershell
cd Backend
npm ci
npm run dev
```

```powershell
cd Frontend
npm ci
npm start
```

Abra http://localhost:4200. A API atende em http://localhost:3333/api/v1.

## Verificar

Para as convenções de organização e leitura do código, consulte [CONTRIBUTING.md](CONTRIBUTING.md).
O padrão também está registrado em [AGENTS.md](AGENTS.md) para futuras alterações assistidas.
Na raiz, execute `npm ci`, `npm run format` e `npm run format:check`.

```powershell
cd Backend
npm test
```

```powershell
cd Frontend
npm test -- --watch=false
npm run build
```

## Arquitetura

```text
Frontend/src/app/
  core/          Modelos, integração HTTP e preferências
  features/      Dashboard, pilotos, equipes, corridas, estatísticas e configurações
  shared/        Navegação e cabeçalho
Backend/src/
  controllers/   Contratos HTTP e validação
  services/      Integração com fontes externas e cache
  config/        Ambiente e metadados editoriais das equipes
  types/         DTOs da API
```

As rotas Angular carregam sob demanda. As páginas consomem DTOs normalizados pelo back-end; o browser não depende dos formatos brutos dos provedores.

## API

### Catálogo próprio

`GET /api/v1/teams`, `/teams/:id`, `/circuits` e `/circuits/:id` expõem o cadastro editorial de 2026. Exemplos: `/api/v1/teams/ferrari` e `/api/v1/circuits/interlagos`. IDs desconhecidos retornam 404 JSON.

O catálogo aceita `?season=2026`. O padrão é explicitamente 2026; um ano ainda não cadastrado retorna 404, e uma temporada inválida retorna 400. Para adicionar outro ano, cadastre os dados em `Backend/src/config/seasons/<ano>` e registre-os em `seasons/index.ts`. O calendário avançar de ano não altera a temporada do catálogo automaticamente.

O Angular consulta esse catálogo para obter logos, carros e detalhes dos circuitos. Os arquivos de imagem continuam estáticos; o JSON retorna suas URLs. Os cadastros ficam em `Backend/src/config`, sem banco de dados ou CRUD público. As respostas identificam a origem como `apexmetrics-editorial` e a temporada, separadas das classificações e resultados consultados nas fontes externas Jolpica/OpenF1. Não se trata de uma API oficial da Formula 1.

Equipes e circuitos carregam independentemente: a falha de uma consulta não apaga a outra, e a nova tentativa solicita apenas o catálogo pendente. Jolpica e OpenF1 possuem clientes separados. As respostas externas são verificadas em execução nos campos consumidos, incluindo estrutura, números finitos, datas e URLs HTTPS das fotos. Formatos inválidos da Jolpica geram erro 502; fotos inválidas são descartadas sem bloquear a classificação. Os contratos não incluem índices fictícios de desempenho.

`GET /api/v1/health`, `/dashboard`, `/drivers`, `/constructors`, `/races`, `/statistics`, `/history`.

As rotas de dados aceitam `?season=current` ou um ano com quatro dígitos. Respostas incluem `data` e `meta` com temporada, indicação de cache, timestamp de geração (`updatedAt`) e horário da resposta (`servedAt`). O health verifica o processo local, não a disponibilidade dos provedores.

| Variável no backend | Padrão                         |
| ------------------- | ------------------------------ |
| PORT                | 3333                           |
| CORS_ORIGIN         | http://localhost:4200          |
| F1_API_BASE_URL     | https://api.jolpi.ca/ergast/f1 |

## Produção

1. Backend: `npm ci`, `npm run build`, `npm start`.
2. Frontend: `npm ci`, `npm run build`, `npm run serve:ssr:f1-blog`.
3. Configure `API_ORIGIN` no servidor do front para a origem do backend (ex.: `https://api.seudominio.com`). O gateway encaminha `/api/v1` mantendo a mesma origem no browser.
4. Configure `PORT` conforme a hospedagem. O servidor Angular usa 4000 por padrão. Use a mesma versão de Node da validação local.

Para hospedagem estática, configure um reverse proxy para `/api/v1` e fallback das rotas Angular.

### Pacote para Sites / Worker

Após `npm run build` em `Frontend`, execute na raiz:

```powershell
npm run build:hosted
npm run test:hosted
```

O pacote `dist/server/index.js` serve o Angular e a API na mesma origem, com os mesmos serviços de domínio do Express. Assets são incorporados ao Worker e não há dependência de um servidor localhost. A publicação no Sites usa um checkout isolado em `.publishing/apexmetrics`; credenciais não fazem parte do projeto.

As páginas dinâmicas usam renderização no cliente, evitando gravar dados da temporada no HTML durante o build. A API tem cache em memória por instância. Reinícios e novas instâncias podem gerar novas consultas.

## Fontes e limites

- Classificações e calendário: Jolpica F1; fotografias: OpenF1.
- Cache em memória: 10–60 minutos, reiniciado com o processo. Não é telemetria ao vivo.
- O histórico soma pontos dos resultados de GPs concluídos e suas sprints. Ajustes aplicados apenas à classificação do campeonato podem gerar diferenças. As classificações oficiais continuam sendo usadas nos rankings.
- A volta mais rápida exibida é a do último GP com resultados. Não são simulados clima, pit stops ou telemetria.
- Programação recebida em UTC e convertida para Brasília ou UTC conforme preferência. A contagem regressiva não anuncia corridas como transmissão ao vivo.
- Metadados técnicos das equipes são cadastros editoriais e precisam de revisão por temporada. Dados e traçados dos circuitos foram consultados nas páginas oficiais da F1.
- Carros e logos de 2026 ficam em `Frontend/public/cars` e `Frontend/public/teams`. A origem e a URL de download de cada arquivo estão em `Frontend/public/asset-sources.json`. Retratos podem faltar; a interface oferece alternativas textuais quando uma imagem está indisponível.
- A integração usa os endpoints canônicos da Jolpica e identifica o cliente HTTP como `ApexMetrics/1.0`. Respostas 502/503/504 recebem uma única nova tentativa; 403 é informado sem tentativas repetidas. Equipes continuam disponíveis quando apenas o complemento de pilotos falha.
- As referências em `Frontend/public/.ideias` orientam o visual; os números e textos demonstrativos das imagens não foram copiados como dados reais.
- Preferências ficam somente no navegador. A interface mantém apenas controles implementados.

Projeto independente, sem afiliação à Formula 1, equipes ou pilotos. Marcas e imagens pertencem aos respectivos titulares.
