# API do ApexMetrics

Base local: `http://localhost:3333/api/v1`.

Base em produção: `https://fullstack-formula1.vercel.app/api/v1`.

Todos os endpoints abaixo utilizam `GET`. O catálogo é somente leitura e não exige autenticação própria. As respostas de dados utilizam `data` e `meta`; os campos de metadados variam entre o catálogo editorial e os endpoints que consultam provedores externos.

## Catálogo próprio

| Endpoint        | Retorno                                                 |
| --------------- | ------------------------------------------------------- |
| `/teams`        | Equipes cadastradas, ficha técnica e URLs dos assets.   |
| `/teams/:id`    | Uma equipe; exemplo: `/teams/ferrari`.                  |
| `/circuits`     | Circuitos cadastrados, traçados e informações da pista. |
| `/circuits/:id` | Um circuito; exemplo: `/circuits/interlagos`.           |

Aceita `?season=2026`. O padrão é fixo em **2026**, não o ano atual do sistema. Uma temporada inválida ou múltiplos valores de temporada retornam **400**. Um ano válido sem cadastro ou um ID inexistente retorna **404**.

Exemplo de consulta:

```http
GET /api/v1/teams/ferrari?season=2026
```

Estrutura de resposta, com campos abreviados para leitura:

```json
{
  "data": {
    "id": "ferrari",
    "logo": "/teams/ferrari.webp",
    "car": "/cars/ferrari.webp"
  },
  "meta": {
    "season": "2026",
    "source": "apexmetrics-editorial",
    "description": "Cadastro próprio de 2026; não representa dados ao vivo."
  }
}
```

As URLs de imagens são relativas à origem que serve o frontend. Na execução local, abra-as em `localhost:4200`; em produção, frontend e API compartilham o domínio.

Para adicionar uma temporada, crie seus cadastros em `Backend/src/config/seasons/<ano>` e registre-os em `Backend/src/config/seasons/index.ts`. Os cadastros atuais não incluem métricas fictícias de desempenho. Carros e logos continuam em `Frontend/public`, com suas fontes registradas em `ASSETS.md`.

## Dados de fontes externas

| Endpoint        | Retorno                                                                         |
| --------------- | ------------------------------------------------------------------------------- |
| `/dashboard`    | Líderes, classificação resumida, próximo GP e indicação de dados indisponíveis. |
| `/drivers`      | Classificação de pilotos, com fotos opcionais.                                  |
| `/constructors` | Classificação de equipes e complemento de pilotos.                              |
| `/races`        | Calendário e sessões publicadas, incluindo sprints.                             |
| `/statistics`   | Resumo de resultados e comparações da temporada.                                |
| `/history`      | Pontos acumulados de resultados de GPs e sprints.                               |

Esses endpoints aceitam `?season=current` ou um ano com quatro dígitos. Os catálogos editoriais e seus assets não acompanham automaticamente temporadas históricas.

As respostas incluem metadados como `season`, `cached`, `updatedAt` e `servedAt`. A data da resposta não significa que o provedor publicou dados novos naquele instante. O histórico soma os pontos dos resultados e pode diferir de ajustes exclusivos da classificação do campeonato.

Formatos inesperados da Jolpica são rejeitados com **502**. Falhas de transporte podem retornar **503**; indisponibilidade da fonte também pode gerar **502**. Retratos inválidos ou indisponíveis são opcionais e não bloqueiam a classificação. O painel pode responder com dados parciais e informar os recursos indisponíveis.

## Histórico para análises de pilotos

`/history` mantém `drivers` e `constructors` limitados às cinco primeiras séries para os gráficos resumidos. O campo `driverDetails` inclui todos os pilotos presentes nos resultados publicados, inclusive participantes que pontuaram apenas em sprint.

Cada registro contém `id`, `name`, `color`, `points` acumulados e `roundPoints` ganhos por etapa, alinhados a `rounds`. Os pontos incluem o GP e a sprint correspondente. `wins` e `podiums` consideram somente GPs. `raceResults` conta presenças na lista de resultados de GPs, sem garantir que o piloto tenha largado.

Antes da primeira participação, os vetores recebem zeros; etapas posteriores sem resultado preservam o acumulado. O catálogo completo permite comparações livres e análises recentes no frontend sem criar índices fictícios de desempenho.

## Saúde e erros

`GET /health` informa se a aplicação responde. Não testa a disponibilidade de Jolpica ou OpenF1.

Endpoints desconhecidos retornam **404** em JSON. Exemplo:

```json
{
  "status": "error",
  "message": "Endpoint não encontrado."
}
```

As mensagens variam conforme o erro. Não há garantia de atualização contínua nem acordo de disponibilidade dos provedores externos.
