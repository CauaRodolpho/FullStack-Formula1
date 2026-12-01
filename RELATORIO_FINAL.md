# Relatório de evolução do ApexMetrics

Data: 26 de novembro de 2026.

## Resultado entregue

As etapas de interface, integração, organização, validação e publicação previstas nesta revisão foram concluídas. O projeto mantém Angular no frontend e Node/Express no backend. A versão hospedada utiliza os mesmos serviços de domínio em um Worker, com interface e API na mesma origem.

[Abrir a versão publicada](https://apexmetrics-f1-caua.heateddormouse32.chatgpt.site).

A publicação está privada e exige acesso pelo ChatGPT com a conta autorizada. O serviço confirmou o deploy como concluído. No navegador, foi verificada a tela de autenticação; a revisão funcional completa foi realizada na aplicação local. Não foi feita uma sessão autenticada de navegação na versão hospedada.

## O que mudou

### Interface e experiência

- Identidade visual baseada nas referências: superfícies escuras, fundo quadriculado, vermelho nos estados ativos, cores das equipes e painéis com hierarquia consistente.
- Layouts específicos para desktop e celular, menu lateral recolhível e navegação inferior móvel.
- Títulos e controles em português, estados de carregamento, erro, vazio e ações para tentar novamente.
- Foco no conteúdo ao navegar, link para pular a navegação, rótulos acessíveis e alternativas textuais para imagens ausentes.
- Gráficos com legenda, padrões de linha, consulta tabular e rolagem horizontal no celular para preservar a leitura.

### Páginas

| Página        | Entrega                                                                                                                                   |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Painel        | Líderes, próximo GP, classificação, pontos das equipes, favoritos e histórico real da temporada.                                          |
| Pilotos       | Busca, seleção por URL, retratos, classificação, perfil e comparação de pontos entre companheiros.                                        |
| Equipes       | Seleção por URL, carros e logos locais, ficha técnica, pilotos e indicadores disponíveis na fonte.                                        |
| Corridas      | Calendário selecionável, 23 traçados, informações dos circuitos, sessões reais incluindo sprint, fuso configurável e contagem regressiva. |
| Estatísticas  | Evolução de pontos de pilotos/equipes, vitórias, pódios de GPs, comparação entre companheiros e volta mais rápida do último GP.           |
| Configurações | Perfil, favoritos, fonte, contraste, fuso e verificação da API, com persistência local e mensagem de resultado.                           |

Os textos e números ilustrativos das referências não foram tratados como dados reais. Foram removidos gráficos fictícios, clima simulado, indicadores de telemetria e controles sem comportamento implementado.

### Dados e backend

- Novo endpoint de histórico com paginação, resultados de GPs e sprints, pontos acumulados e tratamento de dados ausentes.
- Programação preserva as datas recebidas e não cria sessões de treino inexistentes em fins de semana sprint.
- Integração Jolpica tipada, com identificação do cliente HTTP, timeout e uma nova tentativa para falhas temporárias específicas.
- Respostas 403 não geram tentativas repetidas. Falhas no complemento de pilotos não impedem a classificação de equipes.
- Cache em memória e compartilhamento de requisições simultâneas reduzem chamadas repetidas.
- Histórico carrega de forma independente para não bloquear o restante do painel.
- Fontes dos carros, logos e circuitos registradas em manifests e em `ASSETS.md`; script permite atualizar os circuitos.

### Organização profissional

- Prettier compartilhado entre front e back, formatação ao salvar no VS Code e checagem automatizada no GitHub Actions.
- Regras em `AGENTS.md` e guia didático em `CONTRIBUTING.md`.
- Templates, estilos e lógica separados; serviços concentram HTTP, persistência e regras compartilhadas.
- Controllers cuidam de HTTP; serviços tratam domínio e integrações; contratos descrevem os dados.
- Componentes compartilhados para gráficos, histórico, logos e apresentação recorrente.
- Código com nomes descritivos, blocos explícitos e tratamento de erros legível.

## Validação realizada

| Verificação     | Resultado                                                                                                       |
| --------------- | --------------------------------------------------------------------------------------------------------------- |
| Prettier        | Todos os arquivos abrangidos passaram.                                                                          |
| Backend         | Build TypeScript e 8 testes passaram.                                                                           |
| Frontend        | 13 testes passaram e build de produção concluído.                                                               |
| Hospedagem      | 3 testes do Worker passaram: URLs internas, tipo de conteúdo dos assets e rejeição de rotas/métodos inválidos.  |
| Integração real | Consultados calendário, classificações, programação e histórico da temporada.                                   |
| Revisão visual  | Seis páginas verificadas em desktop e celular com viewport de 390 × 844.                                        |
| Interações      | Busca vazia, seleção de equipe, tabela dos gráficos, troca de série, contraste, persistência e fuso conferidos. |
| Publicação      | Versão final aceita pelo Sites com status de sucesso e acesso privado preservado.                               |

O build inicial do frontend ficou em aproximadamente 313,38 kB, com transferência estimada em 84,57 kB. As páginas carregam sob demanda. Esses valores são do build, não substituem uma medição de desempenho em dispositivos reais.

Os testes cobrem regras relevantes: pontos de sprint, ausência de tempos, sessões do calendário, falhas de provedores, cache, concorrência, contagem regressiva e armazenamento indisponível. Não existe uma auditoria automatizada completa de acessibilidade nem uma suíte de ponta a ponta para todos os fluxos.

## Análise do projeto

### Pontos fortes

O projeto demonstra um fluxo full stack completo: consumo de fontes externas, normalização no backend, estado compartilhado no Angular, componentes reutilizáveis, tratamento de falhas e hospedagem integrada. A interface possui identidade consistente e permite explorar dados por seleção, busca e URLs compartilháveis.

A distinção entre informações reais, metadados editoriais e dados indisponíveis melhora a credibilidade. O histórico possui regra de cálculo explícita, em vez de curvas decorativas. As convenções e o guia de contribuição tornam a base mais adequada para estudo e manutenção.

Para o portfólio, os melhores exemplos técnicos são o histórico cumulativo com sprints, a degradação parcial quando uma fonte falha e a preservação da programação com conversão de fuso. São decisões que podem ser explicadas em uma entrevista com exemplos concretos.

### Limitações atuais

- Disponibilidade e atualização dependem dos provedores externos; não há telemetria ao vivo.
- Cache é local à instância e reinicia com o processo. Não existe cache distribuído ou armazenamento persistente de resultados.
- Pontos somados dos resultados podem diferir de ajustes aplicados somente à classificação do campeonato. Os rankings usam a classificação fornecida pela fonte.
- Fichas técnicas e assets de 2026 precisam de revisão para temporadas futuras; aceitar um ano na API não torna todos os metadados históricos.
- Preferências ficam no navegador, sem conta própria ou sincronização entre dispositivos.
- Imagens e marcas pertencem aos respectivos titulares; a documentação de origem não equivale a uma licença de redistribuição.
- A publicação privada permite revisão pelo proprietário, mas ainda não funciona como demonstração pública para recrutadores.

### Próximas evoluções recomendadas

1. Preparar a apresentação do portfólio: vídeo curto, descrição do problema, decisões técnicas e capturas das principais telas.
2. Antes de compartilhar uma demonstração pública, revisar os direitos dos assets e definir explicitamente a audiência da hospedagem.
3. Medir Lighthouse/Core Web Vitals e acessibilidade em ambiente publicado, incluindo rede móvel e navegação por teclado.
4. Adicionar testes de ponta a ponta aos fluxos principais e observabilidade para erros/latência dos provedores.
5. Se houver crescimento de tráfego, avaliar cache persistente, limites de requisição e revisão dos metadados por temporada.

Essas recomendações são um novo ciclo de evolução; não foram apresentadas como funcionalidades já implementadas.

## Evidências visuais

As imagens foram capturadas da aplicação local com dados carregados. Consulte a [galeria de capturas](docs/screenshots/README.md).

![Painel em desktop](docs/screenshots/dashboard-desktop.jpg)

## Estado de entrega

O código está disponível no workspace. As alterações do repositório principal foram preservadas, sem commit ou push para o GitHub original. A publicação utilizou um checkout isolado. Credenciais e arquivos `.env` não foram incluídos nesse envio.
