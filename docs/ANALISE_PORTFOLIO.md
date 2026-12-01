# Análise técnica para o portfólio

Revisão de 26/11/2026, com foco em apresentação como projeto de desenvolvedor júnior consumindo APIs.

## Avaliação

O escopo é adequado para demonstrar desenvolvimento júnior: existe uma interface navegável, integração HTTP, transformação de dados, tratamento de falhas e testes de regras relevantes. O diferencial está em explicar essas decisões com clareza e conseguir modificar o código em uma entrevista.

O backend funciona como camada intermediária: consulta Jolpica/OpenF1, organiza os dados e fornece contratos ao Angular. A aplicação não depende de banco de dados próprio, autenticação ou telemetria. Isso deve ficar claro na apresentação, sem prometer uma infraestrutura que o projeto não possui.

## Pontos fortes

- Organização por funcionalidades no Angular e por responsabilidades no backend.
- Contratos TypeScript para reduzir diferenças entre o formato externo e a interface.
- Estados de carregamento, vazio, falha e resultado parcial.
- Cache temporário, timeout e compartilhamento de consultas simultâneas.
- Histórico cumulativo de pontos com sprints e limites de cálculo documentados.
- Rotas selecionáveis por URL, preferências locais e navegação por teclado.
- Prettier e verificações automatizadas, com regras de contribuição legíveis.

## Correções desta preparação

| Situação encontrada                                                | Resultado                                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Hospedagem previa dois servidores e gateway com fallback localhost | Configuração Vercel com frontend estático e função Express na mesma origem.                |
| Frontend tinha tratamento especial para localhost na porta 4200    | Uso uniforme de `/api/v1`, atendido pelo proxy local ou pela função em produção.           |
| Imagens de referência eram copiadas para o build                   | Exclusão de `.ideias` nos assets e no envio Vercel.                                        |
| Endpoints desconhecidos respondiam HTML                            | Fallback JSON com status 404.                                                              |
| Metadados do histórico não incluíam campos usados pelo contrato    | Inclusão de indicação de cache e horário de resposta.                                      |
| Índice da API omitia o histórico                                   | Lista de endpoints atualizada.                                                             |
| Ausência de verificação do pacote Vercel                           | Testes do handler Node e do artefato estático, além de job próprio na integração contínua. |

## Limites que permanecem

- A API externa pode limitar chamadas ou recusar requisições de determinados ambientes. Um build aprovado não garante disponibilidade da fonte na Vercel.
- Cache em memória é perdido em reinícios e não é compartilhado entre instâncias.
- O histórico completo exige múltiplas consultas, podendo demorar no primeiro acesso.
- A renderização Vercel é no cliente. O HTML inicial não contém os dados dos pilotos; SEO completo exigiria uma decisão específica sobre pré-renderização/SSR.
- Metadados e imagens das equipes de 2026 precisam de revisão por temporada. Os direitos dos assets devem ser avaliados para divulgação pública.
- Clientes próprios verificam os campos externos consumidos em tempo de execução; mudanças futuras no formato dos provedores exigem revisão desses validadores.
- Ainda não há uma suíte completa de ponta a ponta, monitoramento de produção ou auditoria formal de acessibilidade.

Não é necessário implementar todos esses recursos para apresentar o projeto como júnior. É mais importante conhecer as limitações e conseguir justificar as escolhas atuais.

## Validação desta preparação

- Build Vercel: backend TypeScript e frontend estático concluídos.
- Backend: 8 testes passaram.
- Frontend: 15 testes passaram.
- Pacote Vercel: 2 testes passaram, cobrindo HTTP do handler e arquivos de produção.
- Prettier e checagem de diferenças: passaram.

O build mantém um aviso de CSS da landing: 7,26 kB, acima do aviso de 4 kB e abaixo do limite de erro de 8 kB. O limite não foi aumentado. Não foi realizado deploy na conta Vercel nem uma validação do roteamento no Preview da plataforma.

## Como apresentar o projeto

Descrição sugerida:

> Desenvolvi o ApexMetrics, uma aplicação Angular com API Node/Express para explorar dados da Fórmula 1. Integrei fontes externas, normalizei respostas com TypeScript e implementei classificação, calendário e histórico de pontos. Trabalhei com tratamento de falhas, cache temporário, testes automatizados e preparação de deploy na Vercel.

Inclua o link do GitHub, o endereço Vercel após validar o Preview e capturas reais. Na entrevista, demonstre uma requisição do navegador até o backend, explique o que acontece quando a fonte falha e mostre um teste de regra de negócio. Evite declarar latência, cobertura, volume de usuários ou ganhos de desempenho sem medições.

## Prioridades após publicar

1. Conferir disponibilidade real dos endpoints na Vercel e observar os logs do primeiro acesso.
2. Gravar uma demonstração curta mostrando busca, calendário e histórico.
3. Adicionar testes de ponta a ponta dos principais fluxos quando houver necessidade concreta.
4. Avaliar persistência/cache compartilhado apenas se o uso e as limitações da fonte justificarem.
