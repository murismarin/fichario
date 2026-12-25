# Atualizar o catálogo (quando sair coleção nova)
Rode na pasta do projeto, com Node instalado:
1. `npm i sharp && mkdir -p data`
2. `node ferramentas/meta.mjs` (coleções e raridades)
3. `node ferramentas/img.mjs` (miniaturas, cerca de 2 min)
4. `node ferramentas/pca.mjs 112 && cp data/model.bin app/` (reconhecimento)
5. `node ferramentas/catalog.mjs` e, sempre em seguida, `node ferramentas/pokedex.mjs` (liga cada carta ao Pokémon; sem ele a Pokédex fica vazia). Apague a pasta `dex/` antes, para baixar os dados novos.
6. Em `app/sw.js`, aumente `fichario-v1` para `v2`, senão o iPhone continua com a versão antiga.

## Embalagens (pasta `pacotes`)
Depois dos passos acima: `mkdir -p packs`, baixe `https://tcgcsv.com/tcgplayer/3/groups` como `packs/groups.json` e rode
`packs.mjs`, `packimg.mjs`, `packcut.mjs 0` até `packcut.mjs 7`, `packfix.mjs`, `packsleeve.mjs` e `packmodel.mjs`.
No fim, copie `packs/packs.bin` para `app/`. Fotos em escadinha precisam das caixas marcadas à mão em `packfix.mjs`.

## Energias, promocionais e kits

O TCGdex não tem foto de várias energias e promos. Depois de `img.mjs`:

1. `produtos.mjs`: lista os produtos do TCGplayer (via tcgcsv.com) em `fill/products.json`.
2. Baixe as listas em inglês do TCGdex: `fill/sets/<id>.json` (uma por coleção) e `fill/en-cards.json` (`/v2/en/cards`).
3. `completar.mjs`: preenche as imagens que faltam, soma promos e kits e unifica os nomes das energias. Parte das cópias `data/index-v1.json`, `thumbs-v1.bin` e `sets-v1.json`.
4. `pca.mjs 112`, `energias.mjs` (gera `energy.bin`, usado por `app/energy.js`) e `catalog.mjs`.
5. `medir.mjs`: mede o acerto por grupo (`ene`, `pro`, `gal`, `pt`, `en`).

`icone.mjs` gera os ícones do app.

## Cópia automática (Firebase)

- Banco: Realtime Database do projeto `tirei`, plano Spark. O endereço fica em `PROD`, em `app/cloud.js`.
- Regras: `firebase-regras.json`, coladas em Realtime Database > Regras. Só dá para ler ou gravar sabendo o código de 16 caracteres; não dá para listar nem apagar uma coleção inteira.
- Cada carta é um registro `{m: hora da mudança, a: hora em que entrou, n/f/r: quantidades}`. Só `m` quer dizer carta retirada. Entre aparelhos, vale o `m` mais novo.
- Para testar: `http://localhost:8766/?db=<endereço do banco>`. Sem `?db=`, a função fica desligada no computador.
