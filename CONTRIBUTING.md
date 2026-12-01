# Guia de organização do código

O objetivo é que o projeto seja fácil de manter e também útil para quem está aprendendo. Código curto não é um objetivo por si só: priorize intenção, fluxo visível e responsabilidades claras.

## Formatação automática

Instale as ferramentas na raiz com `npm ci`. Use:

```powershell
npm run format
npm run format:check
```

O primeiro comando formata; o segundo apenas verifica. O padrão compartilhado usa dois espaços, ponto e vírgula, aspas simples em TypeScript, linhas de aproximadamente 100 caracteres e um atributo HTML por linha. Prettier pode manter expressões simples na mesma linha; blocos de controle devem continuar explícitos.

No VS Code, instale a extensão Prettier recomendada pelo repositório. A configuração local ativa formatação ao salvar. Não instale formatadores concorrentes para o mesmo tipo de arquivo.

A configuração da raiz é a fonte única para front e back. O Git normaliza arquivos de texto para LF; imagens permanecem binárias. O workflow do GitHub executa `format:check` e falha quando a formatação sai do padrão.

## Estrutura e responsabilidades

| Pasta                            | Responsabilidade                                | Exemplo                           |
| -------------------------------- | ----------------------------------------------- | --------------------------------- |
| `Frontend/src/app/features`      | Apresentação e interação de cada funcionalidade | Selecionar um piloto              |
| `Frontend/src/app/core/services` | HTTP, persistência e estado compartilhado       | Carregar classificação            |
| `Frontend/src/app/core/models`   | Contratos tipados usados no front               | `DriverStanding`                  |
| `Frontend/src/app/shared`        | Componentes reutilizados por várias páginas     | Sidebar e header                  |
| `Backend/src/routes`             | Associar URLs a handlers                        | `/drivers`                        |
| `Backend/src/controllers`        | Ler entrada, validar e responder HTTP           | Rejeitar temporada inválida       |
| `Backend/src/services`           | Regras de negócio e integrações                 | Consultar a fonte e aplicar cache |
| `Backend/src/types`              | Contratos de saída                              | `DashboardDTO`                    |
| `Backend/src/config`             | Configuração de ambiente e cadastros editoriais | Metadados das equipes             |

Templates ficam em `.html`; estilos específicos de uma página devem ficar no `.css` correspondente. `global.css` concentra tokens e padrões realmente compartilhados. Não crie uma pasta `utils` para esconder regras de domínio: dê um nome específico ao módulo.

## Como escrever funções

Cada função deve ter uma responsabilidade identificável pelo nome. Separe validação, transformação e efeitos colaterais em blocos legíveis. Use uma instrução por linha e linhas em branco entre etapas diferentes.

```typescript
function validateSeason(season: string): void {
  const isValidSeason = /^(current|[12]\d{3})$/.test(season);

  if (!isValidSeason) {
    throw new Error('Temporada inválida.');
  }
}
```

Evite ternários aninhados, variáveis com nomes genéricos, conversões desnecessárias e comentários que apenas repetem o código. Defina tipos nas fronteiras externas e evite introduzir `any`; dados vindos de JSON precisam de validação antes do uso.

## Organização de classes

Mantenha a ordem: dependências injetadas, estado, valores derivados, construtor, métodos do ciclo de vida, ações públicas e auxiliares privados. Use `readonly` quando a referência não deve ser substituída e `private` para detalhes internos.

No Angular, templates não devem concentrar regras de negócio. Use `computed` para valores derivados. Ao criar timers ou listeners, remova-os quando o componente ou serviço for destruído. Acesso a `window`, `document` e armazenamento precisa respeitar a renderização no servidor.

## Erros e dados

Trate estados de carregamento, vazio, erro e sucesso. Mensagens devem explicar o que aconteceu e a ação disponível. Se um armazenamento estiver corrompido, documente que os padrões serão usados. Não transforme dados ausentes em números inventados.

## Verificação antes de entregar

1. Execute `npm run format` e `npm run format:check` na raiz.
2. No backend, execute `npm test`.
3. No frontend, execute `npm test -- --watch=false` e `npm run build`.
4. Quando houver alteração visual, confira desktop e celular.
5. Descreva a mudança, a validação feita e as limitações que continuam existindo.

Evite testes que apenas repetem a implementação. Priorize regras de domínio, falhas de integrações e comportamento perceptível para o usuário.
