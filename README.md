# Games on Fire

Site que junta os nossos jogos: Calor Invictus, Skytravellers e Human Kagoshico. Cada jogo continua no seu endereço; este site mostra-os, explica-os e leva lá.

O nome e o endereço vivem só em `tools/gerar.py` (`NOME` e `BASE`), como os textos e os jogos.

## Mudar alguma coisa

```bash
pip install cairocffi        # só para a imagem de partilha e os ícones
python3 tools/gerar.py       # volta a gerar as páginas, o sitemap, o robots.txt e o ads.txt
```

As páginas geradas entram no repositório: a Cloudflare Pages publica-as como estão, sem passo de compilação.

## Publicar (Cloudflare Pages)

No ar em https://gamesonfire.net (projeto Pages `gamesonfire`, domínios gamesonfire.net e www.gamesonfire.net).


- Ligar o repositório em Workers & Pages → Create → Pages → Connect to Git.
- Framework: None. Build command: vazio. Output directory: `/`.
- Cada push no `main` publica.

## Um jogo novo

Junta-o à lista `JOGOS` em `tools/gerar.py` (nome, endereço, textos, imagens em `img/`) e corre o gerador. Jogos novos podem viver dentro deste site (por exemplo `/jogos/nome/jogar/`) em vez de terem domínio próprio.

## Jogos rápidos

Vivem neste site: a página em `/slug/` é gerada (lista `RAPIDOS` em `tools/gerar.py`) e o jogo, em `/slug/jogar/`, é feito à mão.

- `rapidos/base.js` e `base.css`: base comum (nível do perito, dificuldade automática, desafio do dia, som, voz, vibração, painéis e temas).
- `rapidos/estrelas.js`: gerado, é a rota de estrelas com os factos.
- `rapidos/ecra.js`: barra, início, pausa, resultado e tela, iguais em todos. A página `/slug/jogar/` é gerada por `casca()` (menos a do Porão da Arca, que é própria).
- Cada jogo tem as regras em `slug/jogar/regras.js`, sem ecrã, e um simulador em `tools/`. Depois de mexer na dificuldade, correr o simulador: cada tipo de jogador deve ficar perto de 70% de vitórias.

| Jogo | Pasta | Simulador |
|---|---|---|
| Porão da Arca | `blocos/` | `tools/simular-blocos.js` |
| Cartas na Tasca | `cartas/` | `tools/simular-cartas.js`; baralhos com solução: `tools/baralhos.js` |
| Chuva de Planetas | `planetas/` | `tools/simular-planetas.js 1` |
| Hora do Biberão | `biberoes/` | `tools/simular-biberoes.js` |
| Painel de Azulejos | `azulejos/` | `tools/simular-azulejos.js` |
| Telhados | `telhados/` | `tools/simular-telhados.js`; vãos possíveis: `tools/vaos-telhados.js` |

### Línguas dos jogos rápidos

Os textos escrevem-se em português dentro de `` $t`…` `` (`rapidos/lingua.js`), com as partes variáveis em `${…}`. Cada língua tem um ficheiro em `tools/i18n/xx.json`. Depois de mudar ou acrescentar um texto: `node tools/i18n.js falta` mostra o que falta traduzir e gera `rapidos/lang/xx.js`. Os nomes dos jogos e dos bairros ficam em português. Os factos das estrelas só existem em português e inglês; nas outras línguas não aparecem. Para experimentar: `?lingua=fr`.

### Música

`rapidos/musica.js` toca as músicas dos seis jogos por síntese, sem ficheiros de som. Um jogo liga a sua com `musica: { tema, est }` em `ECRA.monta`; `est()` diz a tensão (`aperto`, 0 a 1) e, nos Telhados, o bairro. O mesmo ficheiro trata da nota na barra (liga e desliga), do volume na pausa e de baixar a música durante as falas e os outros sons.

### Instalar cada jogo

Cada jogo instala-se a partir do seu endereço (`slug.gamesonfire.net`), que serve este mesmo site. Para ligar um: acrescentar o endereço ao projeto no Cloudflare Pages, confirmar que abre, pôr o slug em `SUBDOMINIOS` (`tools/gerar.py`) e gerar. `rapidos/casa.js` trata do resto: leva o progresso, muda o manifesto e mostra o botão «Instalar o jogo». Os ícones saem de `tools/icones/*.svg` com `python3 tools/icones.py`.

### Anúncios entre partidas

`rapidos/pub.js` é o único sítio: todos os jogos passam por `PUB.entre()` no fim de cada partida. Está desligado (`ATIVA = false`). Só se liga depois de a conta AdSense ser aprovada, de a Google aceitar o site no H5 Games Ads e de haver aviso de consentimento certificado.

### Desafios dos Telhados

O link leva a data, o nome e os toques da corrida (`F.escreve`), e o aparelho de quem recebe refaz a corrida (`F.refaz`). Se a física ou a cidade mudarem, sobe `VER` em `telhados/jogar/regras.js`. A tabela de amigos é feita com os links recebidos e fica no aparelho.

## Créditos

Factos do céu: resumos nossos; posições das estrelas do catálogo HYG (CC BY-SA 4.0).
