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

## Créditos

Factos do céu: resumos nossos; posições das estrelas do catálogo HYG (CC BY-SA 4.0).
