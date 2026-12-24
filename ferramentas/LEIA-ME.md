# Atualizar o catálogo (quando sair coleção nova)
Rode na pasta do projeto, com Node instalado:
1. `npm i sharp && mkdir -p data`
2. `node ferramentas/meta.mjs` (coleções e raridades)
3. `node ferramentas/img.mjs` (miniaturas, cerca de 2 min)
4. `node ferramentas/pca.mjs 112 && cp data/model.bin app/` (reconhecimento)
5. `node ferramentas/catalog.mjs`
6. Em `app/sw.js`, aumente `fichario-v1` para `v2`, senão o iPhone continua com a versão antiga.

## Embalagens (pasta `pacotes`)
Depois dos passos acima: `mkdir -p packs`, baixe `https://tcgcsv.com/tcgplayer/3/groups` como `packs/groups.json` e rode
`packs.mjs`, `packimg.mjs`, `packcut.mjs 0` até `packcut.mjs 7`, `packfix.mjs`, `packsleeve.mjs` e `packmodel.mjs`.
No fim, copie `packs/packs.bin` para `app/`. Fotos em escadinha precisam das caixas marcadas à mão em `packfix.mjs`.
