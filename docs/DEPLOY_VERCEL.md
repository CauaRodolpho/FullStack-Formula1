# Publicar o ApexMetrics na Vercel

## Arquitetura

Um único projeto Vercel serve duas partes:

- Angular estático na CDN, com landing em `/` e painel em `/dashboard`.
- API Express exportada por `api/index.js`, acessível em `/api/v1`.

O navegador consulta a mesma origem. Não é necessário hospedar outro backend, configurar `API_ORIGIN` ou inserir uma chave de API no frontend. O servidor local Express continua em `Backend/src/server.ts`; a função de produção importa apenas `app`, sem abrir uma porta.

O build Vercel desativa o servidor Angular. O SSR existente permanece disponível para outras formas de hospedagem. As regras de roteamento encaminham a API antes do fallback Angular, preservam arquivos estáticos e permitem atualizar URLs como `/drivers?driver=verstappen`. Assets inexistentes com extensão não recebem HTML como resposta.

## Preparação local

Use Node.js 24 e execute na raiz do repositório:

```powershell
npm ci
npm ci --prefix Backend
npm ci --prefix Frontend
npm run build:vercel
npm run test:vercel
npm test --prefix Backend
npm test --prefix Frontend -- --watch=false
npm run format:check
```

O diretório de saída estática é `Frontend/dist/f1-blog/browser`. A API compilada fica em `Backend/dist`. O primeiro comando de build gera ambas as partes. A função importa o backend compilado, portanto não execute o deploy sem o build configurado.

## Importação pela interface da Vercel

1. Envie as alterações revisadas para o seu repositório GitHub.
2. Na Vercel, crie um projeto importando esse repositório.
3. Mantenha **Root Directory** na raiz (`.`), sem escolher `Frontend` ou `Backend`.
4. Use **Framework Preset: Other** e Node.js **24.x**.
5. Mantenha os comandos definidos por `vercel.json`: instalação das três pastas, `npm run build:vercel` e saída `Frontend/dist/f1-blog/browser`.
6. Gere um Preview e faça os testes abaixo antes de promover para Production.

Não há variável obrigatória para a configuração padrão. Se precisar trocar a origem do provedor, configure `F1_API_BASE_URL` nas variáveis de ambiente da Vercel. O padrão é `https://api.jolpi.ca/ergast/f1`. Essa variável fica no backend. `PORT` e `API_ORIGIN` não são necessários neste deploy. A aplicação atual não precisa de token Jolpica/OpenF1.

## Conferência no Preview

- Abrir `/`: a landing e sua prévia devem carregar.
- Abrir `/dashboard`, `/drivers` e `/races` diretamente, depois atualizar o navegador.
- Conferir imagens de carros, circuitos e logos.
- Consultar `/api/v1/health`: deve responder JSON com `status: online`.
- Consultar `/api/v1/drivers?season=invalid`: deve responder 400 JSON.
- Consultar `/api/v1/inexistente`: deve responder 404 JSON.
- Abrir classificações e histórico; em falha, verificar os logs da função e a disponibilidade da fonte externa.
- Verificar celular, busca de pilotos, favoritos e navegação por teclado.

O health confirma que o processo responde; ele não garante que os provedores externos estejam disponíveis. Os testes locais da função e do artefato não substituem a conferência das regras na plataforma.

## Limites conhecidos

O cache é em memória por instância. Ele pode desaparecer em cold starts e não é compartilhado entre funções. O histórico consulta várias páginas da fonte; a função tem orçamento de 60 segundos, mas o frontend interrompe a espera do histórico em 45 segundos. Indisponibilidade, bloqueio de IP ou limitação de chamadas do provedor continuam possíveis após o deploy. Não há promessa de dados ao vivo.

As imagens de referência `.ideias`, credenciais, dependências e builds locais são excluídos do envio. O build instala dependências pelos lockfiles e gera artefatos novos. A origem dos assets está em `ASSETS.md`; revise os direitos de uso antes de divulgá-los amplamente.

## Referências oficiais

- [Funções Node.js](https://vercel.com/docs/functions/runtimes/node-js)
- [Configuração do projeto](https://vercel.com/docs/project-configuration/vercel-json)
- [Roteamento e rewrites](https://vercel.com/docs/routing/rewrites)
