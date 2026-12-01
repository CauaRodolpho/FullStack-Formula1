# Origem dos assets

Os carros e logos das 11 equipes de 2026 foram obtidos da [página oficial de equipes da Formula 1](https://www.formula1.com/en/teams), em 26/11/2026.

- `Frontend/public/cars`: carros em WebP, com largura de até 1200 pixels.
- `Frontend/public/teams`: logos em WebP, com largura de até 200 pixels.
- Logos atualizados em 01/12/2026 para as versões coloridas oficiais, sem filtros de recoloração.
- `Frontend/public/asset-sources.json`: relação exata entre equipe, arquivo local, página de origem e URL usada no download.
- `Frontend/public/circuits`: traçados dos 23 circuitos do calendário consultado.
- `Frontend/public/circuit-sources.json`: origem dos traçados e páginas usadas para consultar extensão, voltas e recorde publicado.
- `scripts/sync-circuits.mjs`: atualização reproduzível do cadastro a partir das páginas oficiais de cada GP.
- Retratos dos pilotos continuam sendo fornecidos pela OpenF1 por meio da API do projeto.
- `images/f1-logo.png` e `images/Perfil.png` já existiam no projeto antes desta etapa.

Os nomes locais seguem os identificadores da Jolpica, como `red_bull`, `aston_martin` e `rb`. O catálogo em `Backend/src/config/seasons/2026` fornece as URLs pela API própria; o Angular não mantém outra lista local. Equipes desconhecidas e falhas de carregamento exibem uma alternativa textual.

As imagens representam a temporada 2026. Não devem ser reutilizadas automaticamente para representar carros de temporadas históricas. Marcas e imagens pertencem aos respectivos titulares; este projeto é uma demonstração independente.
