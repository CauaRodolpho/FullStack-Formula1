# Convenções de desenvolvimento

Estas regras se aplicam ao front e ao back. Leia também `CONTRIBUTING.md` antes de alterar código.

- Escreva código para uma pessoa iniciante conseguir acompanhar o fluxo.
- Use Prettier da raiz: `npm run format` e `npm run format:check`.
- Não comprima funções, condicionais, tratamentos de erro ou várias instruções em uma linha.
- Use chaves em `if`, `else`, loops e callbacks com efeitos colaterais.
- Use nomes que expressem intenção. Evite `p`, `s`, `raw` e abreviações fora de escopos matemáticos pequenos.
- Mantenha componentes focados em apresentação e interação. Coloque HTTP, persistência e regras reutilizáveis em serviços.
- No backend, controllers cuidam de HTTP, services de regras e integrações, e DTOs dos contratos.
- Não introduza abstrações apenas para reduzir linhas. Extraia funções para responsabilidades claras ou regras repetidas.
- Ordene classes: dependências, estado, valores derivados, construtor, ciclo de vida, ações públicas, auxiliares privados.
- Comente o motivo de uma decisão e as limitações da fonte. Não narre instruções óbvias.
- Não use `catch {}` silencioso sem documentar a recuperação esperada.
- Preserve as alterações do usuário. Não execute formatação em dependências, builds ou assets.
- Ao alterar comportamento, execute os testes relevantes e o build do projeto afetado.
- Antes de concluir, execute a checagem de formatação.
