# Design: Tirei!

O nome é o grito de quem abre um pacote e acha uma carta boa. O visual é um mural de azulejos feito de um só módulo: o "!".

## Módulo

- Azulejo quadrado de duas cores chapadas com um "!" (haste afunilada, ponto redondo) em quatro giros. Função `az()` em `app/app.js`.
- Cada coleção tem um par de cores e giros próprios (`duo`). Na lista, a capa é o logotipo sobre a cor da coleção (é o que ajuda a achar o pacote); sem logotipo, a foto do pacote e, por último, a sigla.
- Raridade: de 1 a 6 "!" na ficha. O mural atrás da carta fica mais colorido a cada nível.
- Pokédex: cada Pokémon é um azulejo. Encontrado: figura em pixels sobre a cor do tipo (`TF` em `app/app.js`). Faltando: silhueta sobre verde bem claro, em xadrez.
- Movimento único: ao reconhecer uma carta, os "!" giram até o lugar.

## Cores

Rosa `#ff8cc6` (Coleção), verde `#2dbd76` (Pacotes), manga `#ffc02e`, céu `#5cbef5` (Pokédex), tomate `#d9340f` (ação principal e Escanear), tinta `#10322b` (texto, barras), branco (página).
Texto sobre rosa, verde, manga e céu é sempre tinta. Branco só sobre tinta e tomate. Os textos de raridade usam `--t1` a `--t6`.

## Letras

- Títulos e números grandes: Bagel Fat One (`titulo.woff2`).
- Texto: Gabarito variável (`texto.woff2`).

## Regras

- A carta é a estrela: nada passa por cima dela.
- Sem degradê, sem brilho, sem caixas brancas flutuando. Áreas de cor vão de ponta a ponta.
- Botões com 44 px ou mais; foco visível; `prefers-reduced-motion` desliga o giro.
