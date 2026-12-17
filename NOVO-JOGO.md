# Fazer um jogo novo no Games on Fire

A receita para um jogo já nascer com tudo o que os outros têm.

- **Jogo rápido** (vive neste repositório): é o que se segue. Exemplo: um jogo chamado `farol`.
- **Jogo grande** (repositório próprio): copiar a estrutura do `Bellathor`. O código comum vem daqui com `tools/comum.py`, e o resto está no README dele. Para o mostrar no site, juntá-lo a `JOGOS` em `tools/gerar.py`.

## 1. Começar
1. Criar um ramo com o nome do jogo: `git checkout -b farol`. A Cloudflare publica-o sozinha em `https://farol.gamesonfire.pages.dev/farol/jogar/`, um endereço de teste que não aparece no site nem na Google.
2. Em `tools/gerar.py`, juntar o jogo a `RAPIDOS` com `'oculto': True`. Enquanto estiver oculto, tem página, ícones e instalação, mas não aparece no site.
3. Em `farol/jogar/`: `regras.js` (as contas, sem ecrã) e `jogo.js` (o resto). O `index.html` sai do gerador.
4. Ícone em `tools/icones/farol.svg` e depois `python3 tools/icones.py`. Capa em `img/farol-capa.jpg` (1200 × 630).
5. Em `tools/i18n.js`, juntar `farol` à lista dos jogos e `farol/` a `PREPARA`.

## 2. O que já vem feito (não repetir no jogo)
| O quê | Onde |
|---|---|
| Do site cai-se logo no cartão de início, com os modos e **Instalar** (nunca um cartão antes só com «Jogar»). As lições sobre instalar estão escritas em `casa.js`: ler antes de mexer. Para ver o que o navegador responde: `<endereço>/?diag` | `rapidos/casa.js` |
| Cartão de início, com o que está a meio em destaque | `ECRA.monta`: cada modo diz `meio: () => …` |
| Ecrã inteiro ao carregar em Jogar, em qualquer aparelho | `GOF.inteiro`, chamado por `casa.js` e `ecra.js` |
| Língua do aparelho ou inglês, e a escolha da língua | `rapidos/lingua.js` |
| Música com volume, que baixa com falas e sons | `rapidos/musica.js`: um tema por jogo |
| Nível do perito, pausa, resultado, partilha, voz, vibração | `rapidos/base.js` e `rapidos/ecra.js` |
| Código QR e botão de partilhar no cartão de entrada, no de início e na pausa | `rapidos/qr.js` e `rapidos/partilha.js`; o texto é «nome: frase», ou `convite` em `ECRA.monta` |
| Progresso igual no site instalado e no endereço do jogo | `rapidos/ponte.html` |
| Versão nova sem cache antiga (`?v=`) | `versoes()` em `tools/gerar.py` |

## 3. Regras para o código do jogo
- **Todos os textos** que a pessoa lê ou ouve vão em `` $t`…` ``, com frases inteiras. As partes que mudam entram como `${…}`. Nada de juntar bocados de frases.
- O que se guarda chama-se sempre `farol-…` (`GOF.guardar('farol-heroi', 1)`), senão não passa entre endereços.
- Comandos para dedo e para teclado. Testar a 320, 390 e 844 (deitado) e no computador.
- Mapas reais: só ruas e monumentos, com `© OpenStreetMap` à vista. Nada de nomes de lojas verdadeiras.
- **Todos os jogos e sites têm código QR** que leva ao seu próprio endereço: sempre preto em fundo branco, com margem, e com 2,5 cm ou mais quando é para ler (os pequenos são só o botão que abre o grande). «Enviar» fica sempre ao lado, para quem está longe. Nunca durante a partida. Sobre imagens que são a alma do jogo, só o ícone discreto: `PARTILHA.veste(botao, true)`.
- Nada de personagens de outros: heróis e nomes inventados por nós.

## 4. Antes de cada publicação
```
node tools/i18n.js            # textos: avisa se faltar alguma tradução
python3 tools/gerar.py        # páginas, manifestos e versões
node tools/simular-farol.js   # o jogo consegue-se passar
python3 tools/confere.py      # entrada, instalação, línguas, ecrã inteiro e versões, em todos os jogos
```

## 5. Publicar o jogo no site
1. Traduzir tudo nas 14 línguas (`tools/i18n/xx.json`) e tirar o jogo de `PREPARA`.
2. Na Cloudflare, em **Pages → gamesonfire → Custom domains**, juntar `farol.gamesonfire.net` e esperar que fique ativo.
3. Juntar `farol` a `SUBDOMINIOS` e tirar `'oculto': True` em `tools/gerar.py`.
4. Correr os quatro comandos de cima, juntar o ramo ao `main` e abrir o jogo no site verdadeiro.
- **Todos os jogos nascem com segredos**: pelo menos 4, em português e inglês, para quem paga uma rodada ao criador. Escrevem-se em `worker/src/segredos.js` do repositório Calor-Invictus, que é privado, e nunca aqui, que é público. Têm de ser verdade no código do jogo e ensinar a jogar melhor, sem dar pontos. A página da rodada passa a mostrar o jogo sozinha. A ligação «Paga uma rodada ao criador», no cartão de início, vem de `rapidos/casa.js`.
