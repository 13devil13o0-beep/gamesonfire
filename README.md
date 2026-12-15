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
- **Porão da Arca** (`blocos/`): regras em `blocos/jogar/regras.js`, sem ecrã. `node tools/simular-blocos.js` simula carreiras e mostra se cada tipo de jogador fica perto de 70% de vitórias; correr depois de mexer na dificuldade.

## Créditos

Factos do céu: resumos nossos; posições das estrelas do catálogo HYG (CC BY-SA 4.0).
