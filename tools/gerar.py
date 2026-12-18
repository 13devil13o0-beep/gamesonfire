# Gera o site inteiro a partir dos dados deste ficheiro.
# O nome do site, o endereço e os jogos vivem só aqui: mudar o nome é mudar NOME e BASE e correr
#   python3 tools/gerar.py
# Sem dependências para o HTML; a imagem de partilha usa o cairocffi (pip install cairocffi).
import json, os, html, datetime
import re
import hashlib
import glob

NOME = 'Games on Fire'                     # o nome do site; muda-se só aqui
BASE = 'https://gamesonfire.net'
LEMA = 'Jogos grátis para jogar no telemóvel e no computador, sem instalar nada.'
# As línguas do Calor Invictus e dos Jogos rápidos. Os outros dois jogos e as páginas do site ainda são só em português.
LINGUAS = ['pt', 'en', 'es', 'fr', 'it', 'de', 'nl', 'pl', 'ru', 'tr', 'hi', 'id', 'ja', 'zh', 'vi']
COM_LINGUAS = {'calor-invictus', 'bellathor', 'last-round'}
EMAIL = 'suporte@gamesonfire.net'
RESPONSAVEL = 'Francisco Guedes'
ADSENSE = 'ca-pub-5194189885671918'
HOJE = datetime.date(2026, 12, 17)

# Anúncios da Google (AdSense, anúncios automáticos). O script entra em todas as páginas com conteúdo;
# a Google só mostra anúncios depois de aprovar o site, e o pedido de consentimento (RGPD) é a
# mensagem de privacidade configurada no próprio AdSense, em "Privacidade e mensagens".
ADSENSE_ATIVO = True

# Patrocínios vendidos por nós: aparecem nos espaços marcados "Patrocinado". Sem nenhum ativo, o espaço
# convida a anunciar. Cada um: nome de quem paga, imagem em img/patrocinios/ (1200×300), endereço,
# texto alternativo, onde aparece ('inicio', 'jogos', 'aprender') e até quando (inclusive).
# A data só conta quando se volta a gerar o site: no último dia, gera-se de novo e faz-se push.
PATROCINIOS = [
    # {'nome': 'Loja Exemplo', 'img': 'img/patrocinios/loja.jpg', 'url': 'https://exemplo.pt',
    #  'alt': 'Loja Exemplo: acessórios para jogar', 'onde': ['inicio', 'jogos'], 'ate': datetime.date(2027, 1, 31)},
]

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
e = html.escape

# A ordem desta lista é a ordem em que os jogos aparecem em todo o site.
JOGOS = [
    {
        'slug': 'calor-invictus', 'nome': 'Calor Invictus', 'cor': '#ff4fa3', 'cor2': '#2fd6c4',
        'url': 'https://calor.gamesonfire.net', 'icone': 'img/calor-icone.png', 'capa': 'img/calor-capa.jpg',
        'lema': 'Foge à polícia numa cidade inventada ou na tua cidade real.',
        'genero': 'Ação em mundo aberto', 'estado': 'Disponível', 'idade': 'Maiores de 13 anos',
        'preco': 'Grátis, com compras opcionais',
        'resumo': 'Ação vista de cima, em mundo aberto: assaltos, perseguições e uma polícia que se lembra de ti. '
                  'Joga-se nas Sete Colinas, uma cidade com a alma de Lisboa, ou em qualquer cidade real do mapa.',
        'texto': [
            'O Calor Invictus é um jogo de ação em mundo aberto, visto de cima, para o telemóvel e o computador. O objetivo é juntar 10 000 euros '
            'com assaltos e missões, sem acabar no Forte da Ilha. A polícia não se limita a perseguir: guarda uma descrição de ti, a cor do carro e a roupa que vestes. '
            'Mudar de roupa, pintar o carro ou trocar de veículo faz com que só te reconheçam de perto.',
            'As testemunhas ligam à polícia, e a chamada demora uns segundos: se fugires a tempo, só fica o local. O rádio da polícia é falado em português e diz o que '
            'eles sabem, com o nome das ruas. Há dia e noite, chuva, quatro tipos de veículo com condução própria, rádio no carro com três estações e missões da Rita.',
            'No ecrã inicial podes trocar a cidade inventada por uma cidade real: escreves um lugar, como "Alfama, Lisboa", e o jogo constrói as ruas e os prédios '
            'verdadeiros a partir do OpenStreetMap, num raio de 5 km. Tudo é ficção: nada no jogo incentiva comportamentos reais deste tipo.',
        ],
        'destaques': [
            ('A tua cidade', 'Ruas e prédios reais de qualquer lugar, a partir do OpenStreetMap.'),
            ('Polícia com memória', 'Lembra-se do carro e da roupa; muda de visual para a despistar.'),
            ('Rádio falado', 'A polícia fala em português e diz o nome das ruas por onde vais.'),
            ('Dia, noite e chuva', 'À noite e à chuva todos veem pior, e a cidade muda.'),
            ('Quatro veículos', 'Carro, mota, carrinha e desportivo, cada um com a sua condução.'),
            ('Em 14 línguas', 'Português, inglês, espanhol, francês e mais dez.'),
        ],
        'controlos': [
            ('Mover / conduzir', 'W A S D ou setas', 'polegar esquerdo'),
            ('Apontar e disparar', 'rato', 'polegar direito'),
            ('Roubar carro, vestir, pintar', 'E', 'botão rosa'),
            ('Correr a pé', 'Shift', 'joystick até ao fundo'),
            ('Pausa e guia rápido', 'P e H', 'botões de pausa e ?'),
        ],
        'galeria': [('img/calor-invictus-rua.jpg', 'Perseguição de carro pelas ruas da cidade'),
                    ('img/calor-capa.jpg', 'Calor Invictus')],
        'privacidade': 'https://calor.gamesonfire.net/privacidade.html',
        'termos': 'https://calor.gamesonfire.net/termos.html',
        'notas': 'Joga-se sem conta. A conta, que é opcional, guarda o progresso; entre os 13 e os 17 anos as compras precisam de autorização de um tutor. '
                 'Na versão grátis pode haver anúncios.',
    },
    {
        'slug': 'bellathor', 'nome': 'Bellathor', 'cor': '#ff7a3d', 'cor2': '#5affc8',
        'url': 'https://bellathor.gamesonfire.net', 'icone': 'img/bellathor-icone.png', 'capa': 'img/bellathor-capa.jpg',
        'lema': 'Assaltos de cinema pelos telhados de Lisboa, sozinho ou com 5 amigos.',
        'genero': 'Ação e plataformas', 'estado': 'Novo', 'idade': 'Maiores de 13 anos',
        'preco': 'Grátis, sem conta',
        'resumo': 'Um herói com uma corda, uma equipa no rádio e a polícia atrás. Balança-te de telhado em telhado, abre cofres '
                  'e foge de carrinha, lancha, mota ou quadricóptero, por ruas de Lisboa que existem mesmo.',
        'texto': [
            'O Bellathor é um filme de assalto em que és tu a estrela. Começa às 19h47 nos telhados de Alfama, passa por uma ourivesaria cheia de lasers '
            'e acaba do outro lado do Tejo, com seis cenas seguidas: telhados, cofre, fuga, carrinha, navio e helicóptero. A corda é a tua melhor amiga: agarra-te a candeeiros, '
            'cabos e gruas, balança e larga a subir.',
            'Nos Golpes em Lisboa escolhes o bairro. Alfama, a Baixa e Belém têm as ruas e os prédios verdadeiros, tirados do OpenStreetMap. Quanto mais atuas no mesmo sítio, mais te conhecem, '
            'e há mais guardas e mais drones. Para a fama arrefecer, muda de ares: de quadricóptero por cima dos telhados ou de mota pelas ruas. No Tejo há um porta-contentores à espera.',
            'Com amigos jogam até 6, cada um no seu telemóvel. Em Polícias e ladrões, a polícia prende quem apanhar, e o preso vira múmia de muletas até um colega lhe levar a pastilha. '
            'No Golpe em bando, são todos contra a polícia do computador. Basta mandar o convite: não é preciso conta. '
            'É tudo ficção de banda desenhada, sem sangue, e as lojas, o navio e os cofres são inventados.',
        ],
        'destaques': [
            ('Balanços de corda', 'Agarra-te a candeeiros, cabos e gruas, e larga no momento certo.'),
            ('Lisboa a sério', 'Ruas e prédios verdadeiros de Alfama, da Baixa e de Belém.'),
            ('Até 6 amigos', 'Polícias e ladrões, ou todos no mesmo bando, com um código de 4 letras.'),
            ('Veículos', 'Carrinha, lancha, mota, helicóptero e quadricóptero, e boleias no trânsito.'),
            ('O teu herói', 'Cores, capas, chapéus e máscaras, só com pontos ganhos a jogar.'),
            ('Em 15 línguas', 'Português, inglês, espanhol, francês e mais onze.'),
        ],
        'controlos': [
            ('Correr', 'setas ou A e D', 'polegar esquerdo'),
            ('Saltar e planar', 'Espaço', 'botão Saltar'),
            ('Corda', 'Shift ou rato', 'botão Corda'),
            ('Pulso (ou apito, se fores polícia)', 'E', 'botão Pulso'),
            ('Pausa', 'Esc', 'botão de pausa'),
        ],
        'galeria': [('img/bellathor-amigos.jpg', 'Dois ladrões na corda e a polícia à espera deles no telhado'),
                    ('img/bellathor-mota.jpg', 'De mota entre Alfama e a Baixa, a desviar-se do elétrico'),
                    ('img/bellathor-navio.jpg', 'No porto, a caminho do navio')],
        'privacidade': None,
        'notas': 'Joga-se sem conta, e o progresso fica no teu aparelho. Nas salas com amigos, o nome que escreveres e os movimentos passam pelo nosso servidor só durante o jogo. '
                 'Mapas: © OpenStreetMap contributors.',
    },
    {
        'slug': 'last-round', 'nome': 'Last Round', 'cor': '#f08a2c', 'cor2': '#ffe08a',
        'url': 'https://lastround.gamesonfire.net', 'icone': 'img/last-round-icone.png', 'capa': 'img/last-round-capa.jpg',
        'lema': 'Quem paga a última rodada? Resolve-se num duelo.',
        'genero': 'Duelo para amigos', 'estado': 'Novo', 'idade': 'Maiores de 16 anos',
        'preco': 'Grátis, sem conta',
        'resumo': 'Um duelo do faroeste para jogar à mesa com os amigos. Quando a lanterna acende, ganha quem sacar mais depressa, '
                  'e quem perde aparece no cartaz «Já foste! Vai na caixa»: é quem paga a rodada.',
        'texto': [
            'Antes do duelo, cada um vê o cartaz de procurado do rival, com a arma que calhou aos dois: são seis, todas do tempo do faroeste, e cada jogo novo traz outra. '
            'Depois, o dedo espera no coldre enquanto os dois pistoleiros se olham nos olhos. A lanterna acende quando lhe apetece, e ninguém sabe quando. '
            'A partir daí, cada mira do teu padrão é um momento do duelo: abrir o coldre, agarrar, sacar, erguer e apontar. Levantas o dedo, e o tiro sai.',
            'Cada jogador tem o seu padrão, sorteado ou inventado por ele, e todos têm a mesma dificuldade: o mesmo número de pontos, de curvas e de diagonais. '
            'Se os dois dispararem quase ao mesmo tempo, as balas batem uma na outra e repete-se. Quem sacar antes da luz fica de cuecas, '
            'e quem levantar o dedo cedo de mais acerta no próprio pé.',
            'Escolhe entre morte súbita, melhor de 3, melhor de 5 ou livre, até 15 duelos. Até ao último atira-se ao chapéu, que volta sempre com mais um furo. '
            'Joga-se a dois com um só telemóvel deitado na mesa, ou numa sala até 6, cada um no seu: quem ganha está safo, e o último a perder paga. '
            'A rodada pode ser de café, de sumo ou do que quiserem. É ficção de banda desenhada, sem sangue.',
        ],
        'destaques': [
            ('Um telemóvel chega', 'Deitado na mesa, um em cada ponta, com a mesma luz no mesmo instante.'),
            ('Salas até 6', 'Apontam a câmara ao código QR e entram, sem instalar nada.'),
            ('Justo para todos', 'Padrões de igual dificuldade, e cada tempo conta desde a luz no próprio ecrã.'),
            ('Alvo no chapéu', 'Morte súbita, melhor de 3, melhor de 5 ou livre até 15 duelos.'),
            ('Cartazes de época', 'O de procurado, antes do duelo, e o «Já foste!», pronto a mandar ao grupo.'),
            ('Em 15 línguas', 'Português, inglês, espanhol, francês e mais onze.'),
        ],
        'controlos': [
            ('Pôr a mão no coldre', 'carregar na primeira mira', 'dedo na primeira mira'),
            ('Sacar e apontar', 'arrastar o rato pelo padrão', 'arrastar o dedo pelo padrão'),
            ('Disparar', 'largar o botão do rato', 'levantar o dedo'),
            ('Pausa', 'Esc', 'botão de pausa'),
        ],
        'galeria': [('img/last-round-luz.jpg', 'A luz acendeu: cada mira acertada é um movimento do pistoleiro'),
                    ('img/last-round-olhos.jpg', 'À espera da luz, olhos nos olhos'),
                    ('img/last-round-cartaz.jpg', 'Antes do duelo, o cartaz do rival; no fim, o de quem paga a rodada')],
        'privacidade': None,
        'notas': 'Joga-se sem conta, e as tuas escolhas ficam no teu aparelho. Nas salas com amigos, o nome que escreveres e os disparos passam pelo nosso servidor só durante o jogo. A câmara é opcional: serve para pores a tua cara nos cartazes, e as imagens apagam-se quando fechas o jogo. '
                 'O jogo não mede se alguém está em condições de conduzir: quem bebeu não conduz.',
    },
    {
        'slug': 'skytravellers', 'nome': 'Skytravellers', 'cor': '#ffb02e', 'cor2': '#5fd4ff',
        'url': 'https://skytravellers.gamesonfire.net', 'icone': 'img/skytravellers-icone.png',
        'capa': 'img/skytravellers-combate.jpg',
        'lema': 'Viaja pelas estrelas verdadeiras e aprende o que lá existe.',
        'genero': 'Aventura espacial', 'estado': 'Novo', 'idade': 'Para todas as idades',
        'preco': 'Grátis, sem conta',
        'resumo': 'Uma frota humana em fuga salta de estrela em estrela pelo céu real que rodeia o Sol. '
                  'Cada estrela do mapa existe mesmo, no sítio certo, e cada viagem ensina alguma coisa sobre ela.',
        'texto': [
            'O Skytravellers junta um jogo de naves a uma viagem pelo universo verdadeiro. O mapa tem 4060 estrelas reais até 100 anos-luz do Sol, '
            'tiradas do catálogo científico HYG, e roda-se com o dedo como um planetário. A Arca, a nave-mãe da frota, salta de estrela em estrela, '
            'e cada salto gasta uma célula quântica e deixa um rasto que as máquinas do Coro seguem.',
            'Ao chegar, o diário de bordo separa sempre duas coisas: o facto real, que diz o que a ciência sabe daquela estrela (Proxima Centauri tem um planeta na zona habitável, '
            'Sirius tem uma companheira anã branca, Algol escurece a cada 2,9 dias), e a história do jogo, que é ficção e está marcada como tal. '
            'Quando o salto passa perto de uma nebulosa ou galáxia, o jogo pára cinco segundos para mostrar uma fotografia verdadeira, tirada por telescópios.',
            'Em cada sistema pode-se aterrar nos planetas rochosos, gelados ou oceânicos e explorá-los a pé. Nas anãs vermelhas há erupções estelares, como na realidade, '
            'e é preciso abrigar-se atrás das rochas. As criaturas que lá vivem são inventadas, e o jogo diz isso mesmo. No espaço, os combates contra o Coro mudam de tática: '
            'as máquinas aprendem com cada batalha.',
        ],
        'destaques': [
            ('Céu verdadeiro', '4060 estrelas reais, com distâncias, cores e constelações certas.'),
            ('Aprende a jogar', 'Factos reais sobre cerca de 25 estrelas famosas, sempre separados da ficção.'),
            ('Fotografias reais', 'Nebulosas e galáxias fotografadas por telescópios, guardadas num Atlas do céu.'),
            ('Aterrar a pé', 'Planetas rochosos, gelados e oceânicos, com erupções e criaturas novas.'),
            ('Inimigos que aprendem', 'O Coro lembra-se das tuas táticas e responde na batalha seguinte.'),
            ('Voz, som e vibração', 'Missões faladas em português, música gerada pelo jogo e vibração no telemóvel.'),
        ],
        'controlos': [
            ('Andar ou voar', 'W A S D ou setas', 'polegar esquerdo'),
            ('Apontar e disparar', 'rato', 'polegar direito'),
            ('Míssil', 'Espaço', 'botão Míssil'),
            ('Turbo / correr', 'Shift', 'botão Turbo / Correr'),
            ('Rodar o mapa', 'arrastar', 'arrastar; dois dedos para aproximar'),
        ],
        'galeria': [('img/skytravellers-combate.jpg', 'Combate junto a um buraco negro, com a Arca em baixo'),
                    ('img/skytravellers-mapa.jpg', 'O mapa 3D das estrelas reais à volta do Sol'),
                    ('img/skytravellers-planeta.jpg', 'Exploração a pé na superfície de Marte')],
        'privacidade': None,
        'notas': 'Não pede conta nem guarda dados fora do teu aparelho: o progresso fica no próprio navegador. '
                 'As fotografias vêm da Wikimedia Commons, com os créditos de cada uma.',
    },
    {
        'slug': 'human-kagoshico', 'nome': 'Human Kagoshico', 'cor': '#7b5cff', 'cor2': '#ffb3c7',
        'url': 'https://kagoshico.gamesonfire.net', 'icone': 'img/kagoshico-icone.png', 'capa': 'img/kagoshico-capa.jpg',
        'lema': 'Cuida de um humano virtual desde o biberão até aos 21 anos.',
        'genero': 'Simulação de vida', 'estado': 'Disponível', 'idade': 'Maiores de 13 anos',
        'preco': 'Grátis, com Premium opcional',
        'resumo': 'Um humano virtual cresce em tempo real, cuidado por jogadores de verdade: do biberão à escola, '
                  'da adolescência à vida adulta, com conversas que mudam com a idade.',
        'texto': [
            'No Human Kagoshico cuidas de uma criança virtual ao longo da vida inteira, que dura cerca de 107 dias reais. Ao início, é dar o biberão, mudar a fralda '
            'e acompanhar os marcos de saúde. Depois vêm o jardim de infância, a escola por ciclos, os exames, a mesada, o primeiro emprego e a carta de condução.',
            'A partir de um ano a criança fala contigo, de acordo com a idade e a personalidade, e lembra-se do que lhe ensinas. Na adolescência tem estilo próprio e pode '
            'recusar o que não gosta. Aos 18 anos decide entre a universidade e o trabalho, e aos 21 recebe a Nota do Adulto: saúde, educação, autonomia, relações, felicidade e finanças.',
            'Pode-se cuidar a dois, com um código de convite. Quem desiste ou se descuida perde a criança, e outro jogador pode acolhê-la para a vida continuar. '
            'Todos os meses há uma geração nova, com classificação por apelido.',
        ],
        'destaques': [
            ('Vida inteira', 'Do biberão aos 21 anos, em cerca de 107 dias reais.'),
            ('Conversas', 'A criança fala contigo conforme a idade e lembra-se do que lhe ensinas.'),
            ('Escola e trabalho', 'Ciclos, exames, explicações, mesada, emprego e carta.'),
            ('Cuidar a dois', 'Convida outra pessoa para tomar conta contigo.'),
            ('Acolhimento', 'Uma criança abandonada pode ser acolhida por outro jogador.'),
            ('Gerações mensais', 'Classificação por apelido, emblemas e herança.'),
        ],
        'controlos': None,
        'galeria': [('img/kagoshico-capa.jpg', 'Human Kagoshico')],
        'privacidade': 'https://kagoshico.gamesonfire.net/privacidade.html',
        'termos': 'https://kagoshico.gamesonfire.net/termos.html',
        'notas': 'Entra-se com um link enviado por email, sem palavra-passe. '
                 'Menores de 18 anos não fazem compras com dinheiro real.',
    },
]

# Jogos rápidos: partidas de poucos minutos que vivem dentro deste site, em /slug/ (página) e /slug/jogar/ (jogo, feito à mão).
# Todos usam a base comum em rapidos/ (nível do perito, desafio do dia, som e painéis).
RAPIDOS = [
    {
        'mao': True,      # o jogo tem a sua própria página em blocos/jogar/index.html
        'slug': 'blocos', 'nome': 'Porão da Arca', 'cor': '#ffb02e', 'capa': 'img/blocos-capa.jpg',
        'genero': 'Encaixar blocos', 'do': 'skytravellers',
        'lema': 'Arruma a carga da Arca e salta de estrela em estrela.',
        'resumo': 'Encaixa caixas no porão da nave do Skytravellers. Cada linha cheia carrega o núcleo de salto, e cada salto leva-te a uma estrela que existe mesmo.',
        'regras': [
            'Arrasta as três caixas que esperam em baixo para o porão de 8 por 8. Não se rodam, por isso guarda lugar para as grandes.',
            'Enche uma linha ou uma coluna inteira e ela sai do porão. Várias de uma vez, ou em jogadas seguidas, valem mais pontos.',
            'Cada linha carrega o núcleo. Com ele cheio, a Arca salta e larga pelo caminho as duas linhas mais cheias.',
            'Se nada couber, o guincho troca a carga. Ganhas mais um em cada salto.',
            'Com quatro saltos, a viagem está cumprida. Nos níveis mais altos há caixas presas com cintas: a primeira linha solta-as, a segunda tira-as.',
        ],
        'modos': [
            ('Viagem', 'Quatro saltos até uma estrela nova. A dificuldade ajusta-se a ti: aperta quando ganhas e alivia quando perdes, e o teu nível sobe de Cadete até Lenda.'),
            ('Desafio do dia', 'Vinte cargas, as mesmas para toda a gente: ganha quem fizer mais pontos com elas. Conta os dias seguidos e podes partilhar o resultado.'),
            ('Sem fim', 'Sem meta, só o teu recorde. Fica mais apertado a cada salto.'),
        ],
        'saber': 'As estrelas da rota são verdadeiras e vêm por ordem de distância ao Sol, com um facto sobre cada uma no fim da viagem. São as mesmas que visitas no Skytravellers.',
        'controlos': [('Pousar a carga', 'arrastar com o rato, ou 1, 2, 3, setas e Enter', 'arrastar com o dedo'), ('Trocar a carga', 'G', 'botão Guincho'), ('Pausa', 'Esc', 'botão de pausa')],
    },
    {
        'slug': 'cartas', 'nome': 'Cartas na Tasca', 'cor': '#ff4fa3', 'cor2': '#2fd6c4', 'capa': 'img/cartas-capa.jpg',
        'genero': 'FreeCell e Paciência', 'do': 'calor-invictus', 'scripts': ['regras.js', 'baralhos.js', 'jogo.js'],
        'lema': 'FreeCell e Paciência numa tasca das Sete Colinas.',
        'resumo': 'A polícia do Calor Invictus anda à tua procura e tu estás escondido numa tasca, a jogar às cartas. Cada naipe arrumado tira-te uma estrela de procurado.',
        'partida': '3 a 10 minutos',
        'regras': [
            'O objetivo é o mesmo nos dois jogos: arrumar os quatro naipes, do ás ao rei, nos quatro lugares de cima.',
            'Nas colunas, as cartas põem-se por ordem a descer e com as cores alternadas: um 7 preto em cima de um 8 vermelho.',
            'Na Paciência, vira o monte para teres cartas novas. Uma coluna vazia só recebe um rei.',
            'No FreeCell, todas as cartas estão à vista e há casas livres onde podes guardar uma carta de cada vez.',
            'Toca numa carta e ela vai para o melhor sítio, ou arrasta-a tu. As que já não fazem falta arrumam-se sozinhas.',
        ],
        'modos': [
            ('Paciência', 'O clássico. Começa a virar uma carta de cada vez e, nos níveis altos, passa a virar três.'),
            ('FreeCell', 'Só conta a cabeça, não a sorte: tudo está à vista. Nos níveis altos há menos uma casa livre.'),
            ('Desafio do dia', 'O mesmo baralho para toda a gente, um dia FreeCell e no outro Paciência. Conta o tempo e as jogadas.'),
        ],
        'saber': 'Todos os baralhos têm solução: foram resolvidos antes de entrarem no jogo e estão por ordem de dificuldade. O teu nível escolhe o seguinte, e desfazer é sempre de graça. Aqui não há fichas nem apostas.',
        'controlos': [('Mover cartas', 'clicar ou arrastar; ou 1 a 8 para a coluna e depois o destino', 'tocar ou arrastar'), ('Virar o monte', 'clicar, ou Espaço', 'tocar no monte'), ('Desfazer e dica', 'Z e H', 'botões em baixo'), ('Pausa', 'Esc', 'botão de pausa')],
    },
    {
        'slug': 'planetas', 'nome': 'Chuva de Planetas', 'cor': '#49b8ff', 'cor2': '#ffd25a', 'capa': 'img/planetas-capa.jpg',
        'genero': 'Bolas da mesma cor', 'do': 'skytravellers', 'scripts': ['../../rapidos/estrelas.js', 'regras.js', 'jogo.js'],
        'lema': 'Junta três planetas da mesma cor e abre caminho à Arca.',
        'resumo': 'Chovem planetas em cima da Arca, a nave do Skytravellers. Dispara outro da mesma cor: três juntos rebentam, e tudo o que estava pendurado neles cai no vazio.',
        'regras': [
            'Arrasta o dedo para apontar e larga para disparar. O percurso mostra os ressaltos nas margens e onde o planeta vai pousar.',
            'Três ou mais da mesma cor rebentam. Os que ficam sem apoio caem, e valem muito mais pontos.',
            'Cada tiro que não rebenta nada gasta uma das bolinhas ao lado da nave. Sem bolinhas, a chuva desce uma linha; quando já não há mais chuva, desce o teto.',
            'Por cada oito planetas que caem ganhas um cometa, que leva tudo à volta.',
            'Se os planetas chegarem à linha tracejada, acabou. Nos níveis altos há mais cores e rochas, que só saem a cair.',
        ],
        'modos': [
            ('Abrir caminho', 'Limpa o céu e passas à estrela seguinte, com um facto sobre ela. A dificuldade ajusta-se a ti, de Cadete até Lenda.'),
            ('Desafio do dia', 'O mesmo céu e 40 tiros para toda a gente. Ganha quem fizer mais pontos.'),
            ('Sem fim', 'A chuva nunca pára. Até onde chegas?'),
        ],
        'saber': 'As estrelas por onde passas são verdadeiras e as mesmas do Skytravellers. Os planetas desta chuva é que são inventados.',
        'controlos': [('Apontar e disparar', 'rato, ou setas e Espaço', 'arrastar e largar'), ('Trocar de planeta', 'X', 'botão Trocar, ou tocar no seguinte'), ('Cometa', 'C', 'botão Cometa'), ('Pausa', 'Esc', 'botão de pausa')],
    },
    {
        'slug': 'biberoes', 'nome': 'Hora do Biberão', 'cor': '#a884ff', 'cor2': '#ff9ab0', 'capa': 'img/biberoes-capa.jpg',
        'genero': 'Separar cores', 'do': 'human-kagoshico', 'scripts': ['regras.js', 'jogo.js'],
        'lema': 'Separa as papas por sabores, antes que o bebé comece a chorar.',
        'resumo': 'Na creche do Human Kagoshico misturaram as papas todas. Verte de um biberão para outro até cada um ter um só sabor, e não gastes a paciência do bebé.',
        'regras': [
            'Toca num biberão e depois noutro, para verter. Só se verte para cima do mesmo sabor, ou para um biberão vazio.',
            'Cada biberão leva quatro doses. Com quatro doses iguais fica pronto e ganha a tetina.',
            'Cada vez que vertes gastas um pouco da paciência do bebé. Se ela acabar, ele chora.',
            'Podes desfazer três vezes e pedir um biberão a mais em cada partida.',
            'Nos níveis altos há mais sabores e papas surpresa, marcadas com «?», que só se veem quando ficam em cima.',
        ],
        'modos': [
            ('Creche', 'Um bebé de cada vez. A quantidade de sabores e a paciência ajustam-se a ti, de Cadete até Lenda.'),
            ('Desafio do dia', 'Os mesmos oito sabores, misturados da mesma maneira, para toda a gente. Ganha quem verter menos vezes.'),
            ('Turno da noite', 'Três minutos no relógio. Cada bebé alimentado dá-te mais uns segundos.'),
        ],
        'saber': 'Todas as misturas têm solução: o jogo resolve-as antes de as mostrar. Cada sabor tem a sua cor e o seu desenho, para quem não distingue bem as cores.',
        'controlos': [('Verter', 'clicar em dois biberões, ou 1 a 9, 0, A, B e C', 'tocar em dois biberões'), ('Desfazer', 'Z', 'botão Desfazer'), ('Biberão extra', 'X', 'botão Mais um biberão'), ('Pausa', 'Esc', 'botão de pausa')],
    },
    {
        'slug': 'azulejos', 'nome': 'Painel de Azulejos', 'cor': '#f0b93a', 'cor2': '#5f9bea', 'capa': 'img/azulejos-capa.jpg',
        'genero': 'Peças que caem', 'do': 'calor-invictus', 'scripts': ['regras.js', 'paineis.js', 'jogo.js'],
        'lema': 'Encaixa azulejos e destapa os painéis antigos da cidade.',
        'resumo': 'Nas paredes das Sete Colinas, a cidade do Calor Invictus, há painéis escondidos. Encaixa os azulejos que caem: cada linha cheia destapa mais um bocado do desenho.',
        'regras': [
            'As peças caem uma a uma. Arrasta para as mover, toca para as rodar e puxa depressa para baixo para as largar.',
            'Quando uma linha fica cheia de ponta a ponta, sai da parede e destapa um bocado do painel.',
            'Várias linhas de uma vez, ou em peças seguidas, valem mais pontos.',
            'Podes guardar uma peça para mais tarde e trocar com ela uma vez por jogada.',
            'Se a parede encher até acima, acabou. Nos níveis altos as peças caem mais depressa e a parede já vem com azulejos partidos.',
        ],
        'modos': [
            ('Restaurar painel', 'Destapa o desenho inteiro e passas ao seguinte: o elétrico, a caravela, a guitarra, a sardinha e outros. A dificuldade ajusta-se a ti.'),
            ('Desafio do dia', 'As mesmas 60 peças para toda a gente. Ganha quem fizer mais pontos.'),
            ('Sem fim', 'Painel atrás de painel, cada vez mais depressa.'),
        ],
        'saber': 'Os oito painéis foram desenhados para este jogo, a pensar nos azulejos azuis e brancos das ruas de Lisboa.',
        'controlos': [('Mover', 'setas para os lados', 'arrastar'), ('Rodar', 'seta para cima', 'tocar, ou botão Rodar'), ('Descer e largar', 'seta para baixo e Espaço', 'arrastar, puxar depressa ou botão Largar'), ('Guardar a peça', 'C', 'botão Guardar'), ('Pausa', 'Esc', 'botão de pausa')],
    },
    {
        'slug': 'telhados', 'nome': 'Telhados', 'cor': '#ff5f7e', 'cor2': '#2fd6c4', 'capa': 'img/telhados-capa.jpg',
        'genero': 'Corrida com um dedo', 'do': 'calor-invictus', 'scripts': ['regras.js', 'jogo.js'], 'partida': '2 a 10 minutos',
        'lema': 'Foge pelos telhados de Lisboa, de corda em corda, com um dedo só.',
        'resumo': 'A Rita, do Calor Invictus, corre pelos telhados com o helicóptero da polícia atrás. Salta de prédio em prédio, balança-te nas luzes da rua e apanha pastéis de nata pelo caminho.',
        'regras': [
            'A Rita corre sozinha. Um toque salta.',
            'Nas avenidas há várias luzes seguidas: vai de corda em corda sem tocar no chão, e cada balanço a mais dá natas.',
            'No ar, segura o dedo perto de uma luz da rua e ela lança a corda. Larga quando já vais a subir do outro lado, para voares mais longe.',
            'Cada bairro tem a sua hora e a sua manha: os lençóis estendidos de Alfama, o elétrico da Baixa, que serve de ponte, os balões da Ribeira e as avenidas compridas do Bairro Alto.',
            'Os toldos às riscas atiram-te para o ar. Os drones andam à altura de um salto: passa por baixo a correr.',
            'Tropeçar numa chaminé, bater num drone ou cair entre os prédios deixa a polícia aproximar-se. Se o avanço chegar a zero, foste apanhada.',
            'Se falhares por pouco, a Rita agarra-se ao beiral e sobe.',
            'Os pastéis de nata dão um pouco de avanço e desbloqueiam lenços novos.',
        ],
        'modos': [
            ('Fuga', 'De bairro em bairro, sem parar: passas a bandeira e continuas a correr. Se fores apanhada, recomeças no bairro onde ias. A velocidade, os vãos e a distância ajustam-se a ti, de Cadete até Lenda.'),
            ('Corrida do dia', 'Os mesmos telhados para toda a gente. Corres contra o teu fantasma, e podes mandar a corrida a um amigo para ele tentar bater-te.'),
            ('Sem fim', 'Cada vez mais depressa, até onde conseguires.'),
        ],
        'saber': 'Há três missões novas por dia, que dão natas. A cidade constrói-se à tua frente, sempre diferente, e todos os vãos se conseguem passar. É ficção: na vida real, os telhados são para os gatos.',
        'controlos': [('Saltar', 'Espaço, seta para cima ou clique', 'tocar'), ('Lançar a corda', 'manter carregado no ar', 'segurar no ar'), ('Soltar a corda', 'largar', 'largar'), ('Pausa', 'Esc', 'botão de pausa')],
    },
]

VISIVEIS = [j for j in RAPIDOS if not j.get('oculto')]   # os que já estão publicados

# As três bolas do logótipo e dos ícones: ficam sempre iguais, seja qual for a ordem dos jogos.
# Os ícones do site saem de tools/icones/site/ com tools/icones.py. Ao mudá-los, subir este número: os navegadores guardam as imagens uma semana.
V_ICONE = '?v=2'
CORES_LOGO = ['#ffb02e', '#ff4fa3', '#7b5cff']

CEU = json.load(open(os.path.join(RAIZ, 'tools', 'ceu.json'), encoding='utf-8'))
TIPOS = {'neb': 'Nebulosa', 'pn': 'Nebulosa planetária', 'sn': 'Resto de supernova', 'gc': 'Enxame globular',
         'oc': 'Enxame aberto', 'gxy': 'Galáxia'}

CSS = """
:root{color-scheme:dark;--bg:#07091a;--bg2:#0e1330;--ink:#eef1ff;--mut:#a3abcf;--line:rgba(160,175,240,.18);--ac:#ffb02e;--r:18px;--topo:rgba(7,9,26,.72);--etq:rgba(7,9,26,.85);--leve:rgba(255,255,255,.06);--leve2:rgba(255,255,255,.03);--luz1:#24184d;--luz2:#0f2a4a;--tinta:100%}
:root[data-tema=claro]{color-scheme:light;--bg:#f6f6fc;--bg2:#fff;--ink:#15182e;--mut:#535b7c;--line:rgba(45,55,120,.17);--topo:rgba(255,255,255,.82);--etq:rgba(255,255,255,.93);--leve:rgba(45,55,120,.08);--leve2:rgba(45,55,120,.03);--luz1:#ffe3ef;--luz2:#e2edff;--tinta:52%}
/* no claro, as cores vivas dos jogos escurecem quando são texto, para se lerem */
.cartao,.caixa,.ceu,.rank,.jogo-hero,section{--ct:color-mix(in srgb,var(--c,var(--ac)) var(--tinta),#1b1030)}
.tema{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:12px;border:1px solid var(--line);background:none;color:var(--ink);cursor:pointer;padding:0}.tema svg{width:19px;height:19px}.tema .sol{display:none}[data-tema=claro] .tema .sol{display:block}[data-tema=claro] .tema .lua{display:none}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;background:radial-gradient(1200px 600px at 80% -10%,var(--luz1) 0,transparent 60%),radial-gradient(900px 500px at -10% 20%,var(--luz2) 0,transparent 55%),var(--bg);
  color:var(--ink);font:17px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit}img{max-width:100%;display:block}
.w{max-width:1120px;margin:0 auto;padding:0 20px}
header.top{position:sticky;top:0;z-index:5;backdrop-filter:blur(10px);background:var(--topo);border-bottom:1px solid var(--line)}
header.top .w{position:relative;display:flex;align-items:center;gap:18px;height:62px}
.inst{flex:none;font:inherit;font-weight:700;font-size:15px;color:#fff;background:linear-gradient(90deg,#ff4fa3,#7b5cff);border:0;border-radius:999px;padding:8px 14px;cursor:pointer}
.ios{position:fixed;inset:0;z-index:50;display:flex;align-items:flex-end;justify-content:center;background:rgba(3,4,12,.7);padding:16px}.ios>div{max-width:440px;width:100%;background:var(--bg2);border:1px solid var(--line);border-radius:18px;padding:20px}.ios ol{padding-left:22px;margin:10px 0 16px}
.marca{position:relative;white-space:nowrap;display:flex;align-items:center;gap:10px;font:inherit;font-weight:800;font-size:19px;letter-spacing:-.01em;color:var(--ink);background:none;border:1px solid transparent;border-radius:13px;min-height:46px;padding:0 12px;margin-left:-13px;cursor:pointer}.marca:hover,.marca[aria-expanded=true]{background:var(--leve);border-color:var(--line)}
.marca u{flex:none;line-height:0;text-decoration:none}[data-qr]{text-decoration:none;line-height:0}.pq{display:grid;justify-items:center;gap:8px;padding:8px 8px 10px;font-size:15px;line-height:1.3;color:var(--mut)}.part [hidden]{display:none}@media(max-width:380px){.marca u svg{width:25px;height:25px}}.qrp{display:none}@media(min-width:861px) and (pointer:fine){.qrp{display:flex;align-items:center;gap:14px;line-height:1.35}footer .qrp{flex-basis:100%}.jogo-hero .qrp{margin-top:20px;color:var(--mut);font-size:15px}.qrp b{color:var(--ink)}}
.part{position:absolute;z-index:6;left:14px;top:calc(100% + 6px);display:grid;min-width:230px;padding:8px;background:var(--bg2);border:1px solid var(--line);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.35)}.part[hidden]{display:none}.part a,.part button{display:flex;align-items:center;min-height:46px;padding:0 14px;border-radius:10px;font:inherit;font-weight:650;color:var(--ink);background:none;border:0;text-decoration:none;text-align:left;cursor:pointer}.part a:hover,.part button:hover{background:var(--leve)}
.marca i{display:flex;gap:4px}.marca i b{width:10px;height:10px;border-radius:50%}
nav.m{margin-left:auto;display:flex;gap:4px}nav.m a{text-decoration:none;color:var(--mut);padding:8px 12px;border-radius:10px;font-size:15px}
nav.m a:hover,nav.m a[aria-current]{color:var(--ink);background:var(--leve)}
/* tablet e telemóvel: o cabeçalho cabe sempre em 320 ou mais, com o botão de instalar à vista. Num ecrã estreito, as bolinhas ficam por cima do nome, a começar no «a» */
@media(max-width:960px){header.top .w{gap:8px}nav.m{gap:0}nav.m a{padding:8px 9px}.inst{padding:7px 10px}.inst span{display:none}}
@media(max-width:800px){nav.m a.sec{display:none}}
@media(max-width:560px){header.top .w{gap:4px;padding-left:14px;padding-right:14px}.marca{display:grid;grid-template-columns:auto auto;gap:3px 8px;align-content:center;font-size:17px;padding:0 8px;margin-left:-9px}.marca i{grid-area:1/1;margin-left:.78em}.marca i b{width:7px;height:7px}.marca span{grid-area:2/1;line-height:1.1}.marca u{grid-area:1/2/3/3;align-self:center}nav.m a{padding:8px 7px}}
@media(max-width:430px){nav.m a.ini[aria-current],nav.m a.ini:not([aria-current])~a{display:none}}
.pod{display:none}
@media(max-width:345px){h1{font-size:30px}.ficha dd{overflow-wrap:anywhere}nav.m a{padding:8px 3px}nav.m a.rk{display:grid;place-items:center;width:42px;height:40px;padding:0}.pod{display:block;width:32px;height:22px}nav.m a.rk span{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}}
h1,h2,h3{line-height:1.15;letter-spacing:-.02em;margin:0 0 .4em}
h1{font-size:clamp(34px,6vw,58px);font-weight:850}h2{font-size:clamp(26px,3.6vw,36px);font-weight:800}h3{font-size:20px}
p{margin:0 0 1em}.mut{color:var(--mut)}
.hero{padding:64px 0 36px}.hero p.lead{font-size:clamp(18px,2.2vw,21px);color:var(--mut);max-width:640px}
.pilulas{display:flex;flex-wrap:wrap;gap:8px;margin:18px 0 0;padding:0;list-style:none}
.pilulas li{border:1px solid var(--line);border-radius:999px;padding:5px 12px;font-size:14px;color:var(--mut)}
.grelha{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(310px,100%),1fr));gap:20px;margin:10px 0 50px}
@media(min-width:720px){.grelha.dois{grid-template-columns:1fr 1fr}}
.cartao{position:relative;display:flex;flex-direction:column;background:var(--bg2);border:1px solid var(--line);border-radius:var(--r);overflow:hidden;transition:transform .2s,border-color .2s}
.cartao:hover{transform:translateY(-3px);border-color:var(--c)}
.cartao .capa{aspect-ratio:1200/630;object-fit:cover;width:100%;height:auto;border-bottom:1px solid var(--line)}
.cartao .corpo{padding:18px 18px 20px;display:flex;flex-direction:column;gap:8px;flex:1}
.cartao .cab{display:flex;align-items:center;gap:12px}.cartao .cab img{width:46px;height:46px;border-radius:12px}
.vivo{margin:0;font-weight:700;font-size:15px;color:color-mix(in srgb,#2f9e44 70%,var(--tinta))}.vivo::before{content:"";display:inline-block;width:9px;height:9px;border-radius:50%;background:#40c057;margin-right:8px}
.cartao h3{margin:0}.cartao .gen{font-size:13px;color:var(--ct);font-weight:700;text-transform:uppercase;letter-spacing:.06em}
.cartao .acoes{display:flex;flex-wrap:wrap;gap:10px;margin-top:auto;padding-top:8px}.cartao .abre{color:inherit;text-decoration:none}.cartao .abre::after{content:"";position:absolute;inset:0;z-index:1;border-radius:inherit}.cartao .abre:focus-visible{outline:0}.cartao:has(.abre:focus-visible){outline:3px solid var(--ct);outline-offset:3px}.cartao:active{transform:scale(.985)}.cartao .mais{position:relative;z-index:2;color:var(--mut);font-size:15px;padding:10px 12px 10px 0;margin:-6px 0 -8px}.cartao .etq.tem{left:auto;right:14px}
.etq{position:absolute;top:12px;left:12px;background:var(--etq);border:1px solid var(--c);color:var(--ink);font-size:13px;font-weight:700;padding:4px 10px;border-radius:999px}
@media(max-width:960px){nav.m a.lg{display:none}}button.bt{font-family:inherit;cursor:pointer}.bt[hidden]{display:none}.bt{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 20px;border-radius:12px;font-weight:750;text-decoration:none;font-size:16px;border:1px solid transparent}
.bt.p{background:var(--c,var(--ac));color:#140d00}.bt.p:hover{filter:brightness(1.08)}
.bt.s{border-color:var(--line);color:var(--ink);background:var(--leve2)}.bt.s:hover{border-color:var(--c,var(--ac))}
.bt.g{min-height:56px;font-size:18px;padding:0 28px}
section.b{padding:46px 0;border-top:1px solid var(--line)}
.tres{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(240px,100%),1fr));gap:16px}
.caixa{background:var(--bg2);border:1px solid var(--line);border-radius:var(--r);padding:20px}
.caixa h3{color:var(--ct);font-size:17px;margin-bottom:6px}.caixa p{margin:0;color:var(--mut);font-size:15.5px}
.facto{border-left:3px solid var(--ac);padding:2px 0 2px 16px;margin:0 0 18px}.facto b{display:block}
.jogo-hero{padding:40px 0 30px;display:grid;grid-template-columns:1.05fr 1fr;gap:34px;align-items:center}
@media(max-width:860px){.jogo-hero{grid-template-columns:1fr}}
.jogo-hero img.capa{border-radius:var(--r);border:1px solid var(--line);width:100%;height:auto;aspect-ratio:1200/630;object-fit:cover}
.jogo-hero .bt.s{margin-left:4px}.ficha{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:18px 0 22px;font-size:15.5px}.ficha dt{color:var(--mut)}.ficha dd{margin:0;font-weight:650}
table{width:100%;border-collapse:collapse;font-size:15.5px;background:var(--bg2);border-radius:var(--r);overflow:hidden}
th,td{text-align:left;padding:11px 14px;border-bottom:1px solid var(--line)}th{color:var(--mut);font-weight:600;font-size:14px}
.galeria{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(280px,100%),1fr));gap:14px}
.galeria figure{margin:0}.galeria img{border-radius:14px;border:1px solid var(--line);width:100%;max-height:520px;object-fit:cover}
.galeria figcaption{font-size:14px;color:var(--mut);margin-top:6px}
.passos{counter-reset:p;list-style:none;padding:0;margin:0;display:grid;gap:12px}
.passos li{counter-increment:p;position:relative;padding-left:44px}.passos li:before{content:counter(p);position:absolute;left:0;top:0;width:30px;height:30px;border-radius:50%;background:var(--c,var(--ac));color:#140d00;font-weight:800;display:grid;place-items:center;font-size:15px}
.texto{max-width:760px}.texto p{font-size:17.5px}
.ceu{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:14px}
.ceu .caixa b{display:block;margin-bottom:4px;color:var(--ink)}.ceu .caixa small{color:var(--ct);font-weight:700;font-size:12.5px;text-transform:uppercase;letter-spacing:.05em}
footer{border-top:1px solid var(--line);padding:34px 0 50px;color:var(--mut);font-size:15px}
footer .w{display:flex;flex-wrap:wrap;gap:16px 28px;align-items:center}footer nav{display:flex;gap:18px;flex-wrap:wrap}footer a{text-decoration:none}footer a:hover{color:var(--ink)}
.patro{margin:0 0 40px}.patro .rot{font-size:12.5px;color:var(--mut);margin:0 0 6px;letter-spacing:.02em}
.patro a.ban img{width:100%;height:auto;aspect-ratio:4/1;object-fit:cover;border-radius:14px;border:1px solid var(--line)}
.patro .conv{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;padding:22px 24px;border-radius:14px;border:1px dashed rgba(255,176,46,.55);background:linear-gradient(100deg,rgba(255,176,46,.10),rgba(255,79,163,.08) 50%,rgba(123,92,255,.10))}
.patro .conv b{font-size:19px;display:block}.patro .conv span{color:var(--mut);font-size:15px}
.precos{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr));gap:16px}
.rank{list-style:none;counter-reset:r;padding:0;margin:14px 0 0;display:grid;gap:8px;max-width:680px}.rank li{counter-increment:r;display:flex;gap:12px;align-items:baseline;flex-wrap:wrap;background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:10px 14px}.rank li:not(.mut)::before{content:counter(r)'.';font-weight:800;color:var(--ct);min-width:26px}.rank li span{color:var(--mut);font-size:15px}
.precos .caixa ul{margin:10px 0 0;padding-left:18px;color:var(--mut);font-size:15px}
footer button.lnk{background:none;border:0;color:inherit;font:inherit;padding:0;cursor:pointer}footer button.lnk:hover{color:var(--ink)}
.migalhas{font-size:14px;color:var(--mut);padding-top:22px}.migalhas a{text-decoration:none}
:focus-visible{outline:3px solid var(--ac);outline-offset:3px;border-radius:6px}
"""


# Rankings em ecrãs de 320: um pódio de quatro quadrados, 1 em cima e 2 e 3 aos lados
PODIO = ('<svg class="pod" viewBox="0 0 32 22" aria-hidden="true"><rect x="11" y="0" width="10" height="10" rx="2" fill="#ffb02e"/><rect x="11" y="11" width="10" height="10" rx="2" fill="#ffb02e" opacity=".45"/>'
         '<rect x="0" y="11" width="10" height="10" rx="2" fill="#ff4fa3"/><rect x="22" y="11" width="10" height="10" rx="2" fill="#8f75ff"/>'
         '<g fill="#07091a" font-family="system-ui,sans-serif" font-size="8.5" font-weight="900" text-anchor="middle"><text x="16" y="8">1</text><text x="5" y="19">2</text><text x="27" y="19">3</text></g></svg>')


V_QR = hashlib.sha1(open(os.path.join(RAIZ, 'rapidos/qr.js'), 'rb').read()).hexdigest()[:8]


def pagina(caminho, titulo, descricao, corpo, ativo='', imagem='img/partilha.png', extra_head='', raiz=None, anuncios=True):
    prof = caminho.count('/')                    # 'jogos/x/' -> 2
    r = raiz if raiz is not None else '../' * prof
    adsense = (f'<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client={ADSENSE}" crossorigin="anonymous"></script>\n'
               if ADSENSE_ATIVO and anuncios else '')
    url = BASE + '/' + caminho
    cores = ''.join(f'<b style="background:{c}"></b>' for c in CORES_LOGO)
    def nav(href, txt, chave, cls=''):
        cur = ' aria-current="page"' if chave == ativo else ''
        return f'<a class="{cls}" href="{r}{href}"{cur}>{txt}</a>'
    return f"""<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(titulo)}</title>
<meta name="description" content="{e(descricao)}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="{e(NOME)}">
<meta property="og:title" content="{e(titulo)}">
<meta property="og:description" content="{e(descricao)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{BASE}/{imagem}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07091a">
<script>/* os endereços dos jogos rápidos só servem o jogo; o resto está em {BASE} */(function(){{var h=location.hostname.match(/^([a-z]+)[.]gamesonfire[.]net$/),s={json.dumps([x['slug'] for x in RAPIDOS])};if(h&&s.indexOf(h[1])>=0)location.replace(location.pathname==='/'?'/'+h[1]+'/jogar/':'{BASE}'+location.pathname)}})()</script>
<script>/* tema: o escolhido no botão ou, sem escolha, o do aparelho */(function(){{var t;try{{t=localStorage.getItem("gof-tema")}}catch(e){{}}if(t!=="claro"&&t!=="escuro")t=matchMedia("(prefers-color-scheme: light)").matches?"claro":"escuro";document.documentElement.dataset.tema=t;document.querySelector("meta[name=theme-color]").content=t==="claro"?"#f6f6fc":"#07091a"}})()</script>
<meta name="google-adsense-account" content="{ADSENSE}">
<link rel="icon" type="image/png" href="{r}img/favicon.png{V_ICONE}">
<link rel="apple-touch-icon" href="{r}img/icone-180.png{V_ICONE}">
<link rel="manifest" href="{r}manifest.webmanifest">
<meta name="apple-mobile-web-app-title" content="{e(NOME)}">
<style>{CSS}</style>
{adsense}{extra_head}</head>
<body>
<header class="top"><div class="w">
  <button class="marca" id="partilha" type="button" aria-label="{e(NOME)}: partilhar o site" aria-expanded="false"><i aria-hidden="true">{cores}</i><span>{e(NOME)}</span><u data-qr="{BASE}" data-t="32" aria-hidden="true"></u></button>
  <nav class="m" aria-label="Principal">{nav('', 'Jogos', 'inicio', 'ini')}{nav('rankings/', PODIO + '<span>Rankings</span>', 'rankings', 'rk')}{nav('aprender/', 'Aprender', 'aprender', 'sec')}{nav('avenca/', 'Avença', 'avenca', 'sec')}{nav('sobre/', 'Sobre', 'sobre', 'sec')}{nav('ideias/', 'Ideias', 'ideias', 'sec lg')}{nav('contacto/', 'Contacto', 'contacto', 'sec')}</nav>
  <button class="tema" id="tema" type="button" aria-label="Mudar para o tema claro"><svg class="lua" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M20 14.500A8.500 8.500 0 019.500 4a8.500 8.500 0 1010.500 10.500z"/></svg><svg class="sol" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.500"/><path d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M5 5l1.700 1.700M17.300 17.300L19 19M19 5l-1.700 1.700M6.700 17.300L5 19"/></svg></button>
  <button class="inst" id="instalar" type="button" aria-label="Instalar a app" hidden>📲<span> Instalar</span></button>
  <div class="part" id="partM" hidden><div class="pq"><u data-qr="{BASE}" data-t="200"></u><span>Aponta a câmara para abrir</span></div><button id="partE" type="button" hidden>Enviar</button><a class="rd" href="https://wa.me/?text=Jogos%20gr%C3%A1tis%20no%20Games%20on%20Fire%3A%20https%3A%2F%2Fgamesonfire.net%2F" target="_blank" rel="noopener">WhatsApp</a><a class="rd" href="https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fgamesonfire.net%2F" target="_blank" rel="noopener">Facebook</a><button id="partC" type="button">Copiar a ligação</button></div>
</div></header>
<main>
{corpo}
</main>
<footer><div class="w">
  <div class="qrp"><u data-qr="{BASE}" data-t="116"></u><span><b>Leva os jogos no telemóvel</b><br>Aponta a câmara</span></div>
  <span>© {HOJE.year} {e(NOME)} · {e(RESPONSAVEL)}</span>
  <nav aria-label="Rodapé"><a href="{r}">Jogos</a><a href="{r}aprender/">Aprender</a><a href="{r}rankings/">Rankings</a><a href="{r}avenca/">Avença</a><a href="{r}ideias/">Dar uma ideia</a><a href="{r}rodada/">Pagar uma rodada</a><a href="{r}sobre/">Sobre</a><a href="{r}contacto/">Contacto</a><a href="{r}anunciar/">Anunciar</a><a href="{r}privacidade/">Privacidade</a><button class="lnk" id="privAds" type="button" hidden>Cookies e anúncios</button></nav>
</div></footer>
<script src="{r}rapidos/qr.js?v={V_QR}"></script>
<script>
// Instalar o site como app: no Android e no computador o browser oferece-o (beforeinstallprompt);
// no iPhone e no iPad mostram-se os passos do Safari. Nada aparece quando já está instalado.
{{const b=document.getElementById('instalar'),inst=matchMedia('(display-mode: standalone)').matches||navigator.standalone;let ev=null;
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('{r}sw.js').catch(()=>{{}}));
addEventListener('beforeinstallprompt',e=>{{e.preventDefault();ev=e;if(!inst)b.hidden=false}});
addEventListener('appinstalled',()=>{{b.hidden=true;ev=null}});
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
if(ios&&!inst)b.hidden=false;
b.onclick=async()=>{{if(ev){{ev.prompt();await ev.userChoice;ev=null;b.hidden=true;return}}
  const o=document.createElement('div');o.className='ios';o.innerHTML='<div><h3 style="margin:0">Instalar o {e(NOME)}</h3><ol><li>Toca em <b>Partilhar</b> (o quadrado com a seta, em baixo ou em cima no Safari).</li><li>Escolhe <b>Adicionar ao ecrã principal</b>.</li><li>Toca em <b>Adicionar</b>.</li></ol><button class="bt p" style="--c:#ffb02e;border:0" type="button">Percebi</button></div>';
  o.onclick=e=>{{if(e.target===o||e.target.tagName==='BUTTON')o.remove()}};document.body.appendChild(o)}}}}
</script>
<script>
// Códigos QR: cada um leva ao seu site ou jogo. Feitos aqui, sem serviços de fora.
for(const x of document.querySelectorAll('[data-qr]'))x.innerHTML=QR.svg(x.dataset.qr,+x.dataset.t,x.hasAttribute('aria-hidden')?'':'Código QR de '+x.dataset.qr.replace('https://',''));
// Partilhar o site: o código para quem está ao lado, «Enviar» para quem está longe. Com o rato, abre só de passar por cima.
{{const b=document.getElementById('partilha'),m=document.getElementById('partM'),c=document.getElementById('partC'),U='{BASE}/',abre=v=>{{m.hidden=!v;b.setAttribute('aria-expanded',String(v))}};
let tm=0,preso=false;const fixa=v=>{{preso=v;abre(v)}};b.onclick=()=>fixa(!preso);
if(matchMedia('(hover:hover) and (pointer:fine)').matches)for(const x of [b,m]){{x.addEventListener('mouseenter',()=>{{clearTimeout(tm);abre(true)}});x.addEventListener('mouseleave',()=>{{clearTimeout(tm);if(!preso)tm=setTimeout(()=>abre(false),220)}})}}
const E=document.getElementById('partE');if(navigator.share){{E.hidden=false;for(const a of m.querySelectorAll('.rd'))a.hidden=true;E.onclick=()=>navigator.share({{title:'{e(NOME)}',text:'Jogos grátis no {e(NOME)}',url:U}}).then(()=>fixa(false)).catch(()=>{{}})}}
c.onclick=async()=>{{try{{await navigator.clipboard.writeText(U);c.textContent='Ligação copiada'}}catch(e){{c.textContent=U}}setTimeout(()=>{{fixa(false);c.textContent='Copiar a ligação'}},1400)}};
addEventListener('click',e=>{{if(!m.hidden&&!m.contains(e.target)&&!b.contains(e.target))fixa(false)}});addEventListener('keydown',e=>{{if(e.key==='Escape'&&!m.hidden){{fixa(false);b.focus()}}}})}}
</script>
<script>
// Tema claro ou escuro: fica guardado neste aparelho.
{{const b=document.getElementById('tema'),R=document.documentElement,rot=()=>b.setAttribute('aria-label','Mudar para o tema '+(R.dataset.tema==='claro'?'escuro':'claro'));rot();
b.onclick=()=>{{const t=R.dataset.tema==='claro'?'escuro':'claro';R.dataset.tema=t;document.querySelector('meta[name=theme-color]').content=t==='claro'?'#f6f6fc':'#07091a';try{{localStorage.setItem('gof-tema',t)}}catch(e){{}}rot()}}}}
// Jogos instalados: no Android sabe-se daqui (o manifesto e os assetlinks de cada jogo ligam-nos a este site).
// O cartão inteiro abre o jogo. Instalar e jogar escolhem-se no cartão seguinte, já dentro do jogo e na língua do aparelho.
{{const L=document.querySelectorAll('[data-jogo]');
if(matchMedia('(display-mode: standalone)').matches)for(const a of L)if(a.pathname==='/')a.search='?site=1';
if(L.length&&navigator.getInstalledRelatedApps)navigator.getInstalledRelatedApps().then(A=>{{for(const a of L)if(A.some(x=>x.url&&x.url.startsWith(a.dataset.jogo+'/'))){{const c=a.closest('.cartao');if(c){{const t=document.createElement('span');t.className='etq tem';t.textContent='Instalado';c.append(t)}}else a.textContent='Abrir a app'}}}}).catch(()=>{{}})}}
</script>
<script>
// Volta a abrir a mensagem de consentimento da Google (só existe depois de o AdSense a carregar).
{{// Last Round: só diz que há gente à espera quando há mesmo
const V=document.querySelectorAll('[data-saloon]');if(V.length)fetch('https://salas.gamesonfire.net/lr/porta').then(r=>r.json()).then(d=>{{if(d.n>0)for(const v of V){{v.textContent=d.n===1?'1 pistoleiro à espera no Saloon':d.n+' pistoleiros à espera no Saloon';v.hidden=false}}}}).catch(()=>{{}})}}
{{const b=document.getElementById('privAds');window.googlefc=window.googlefc||{{}};googlefc.callbackQueue=googlefc.callbackQueue||[];
googlefc.callbackQueue.push({{CONSENT_API_READY:()=>{{b.hidden=false}}}});b.onclick=()=>{{try{{googlefc.showRevocationMessage()}}catch(e){{}}}}}}
</script>
</body>
</html>
"""


def espaco(onde, r):
    """Espaço patrocinado: o patrocínio ativo para esta zona, ou o convite a anunciar."""
    ativos = [p for p in PATROCINIOS if onde in p['onde'] and p['ate'] >= HOJE]
    if ativos:
        p = ativos[HOJE.toordinal() % len(ativos)]
        return (f'<aside class="patro" aria-label="Patrocinado"><p class="rot">Patrocinado · {e(p["nome"])}</p>'
                f'<a class="ban" href="{e(p["url"])}" rel="sponsored noopener"><img src="{r}{p["img"]}" alt="{e(p["alt"])}" loading="lazy" width="1200" height="300"></a></aside>')
    return (f'<aside class="patro" aria-label="Espaço publicitário"><div class="conv"><div><b>Este espaço pode ser teu</b>'
            f'<span>Anuncia a tua marca, a tua loja ou o teu jogo a quem joga em {len(LINGUAS)} línguas.</span></div>'
            f'<a class="bt p" style="--c:#ffb02e" href="{r}anunciar/">Anunciar no {e(NOME)}</a></div></aside>')


def linguas(j):
    return f'{len(LINGUAS)} línguas' if j in RAPIDOS or j['slug'] in COM_LINGUAS else 'Em português'


def casa(j):
    """O endereço onde o Jogo rápido se instala."""
    return f"https://{j['slug']}.gamesonfire.net"


def cartao(j, r):
    return f"""<article class="cartao" data-s="{j['slug']}" style="--c:{j['cor']}">
  <span class="etq">{e(j['estado'])}</span>
  <img class="capa" src="{r}{j['capa']}" alt="" loading="lazy" width="1200" height="630">
  <div class="corpo">
    <div class="cab"><img src="{r}{j['icone']}" alt="" width="46" height="46"><div><div class="gen">{e(j['genero'])}</div><h3><a class="abre" data-jogo="{j['url']}" href="{j['url']}/" rel="noopener">{e(j['nome'])}</a></h3></div></div>
    <p class="mut" style="margin:0">{e(j['lema'])}</p>{'<p class="vivo" data-saloon hidden></p>' if j['slug'] == 'last-round' else ''}
    <ul class="pilulas" style="margin:4px 0 0"><li>{e(linguas(j))}</li><li>{e(j['preco'])}</li><li>{e(j['idade'])}</li></ul>
    <div class="acoes"><a class="mais" href="{r}jogos/{j['slug']}/">Saber mais</a></div>
  </div>
</article>"""


def cartao_rapido(j, r, destaque=False):
    etq = '<span class="etq">Novo</span>' if destaque else ''
    pil = '<ul class="pilulas" style="margin:4px 0 0"><li>' + linguas(j) + '</li><li>Grátis, sem conta</li><li>Para todas as idades</li></ul>' if destaque else ''
    return f"""<article class="cartao" data-s="{j['slug']}" style="--c:{j['cor']}">{etq}
  <img class="capa" src="{r}{j['capa']}" alt="" loading="lazy" width="1200" height="630">
  <div class="corpo"><div><div class="gen">{e(j['genero'])}</div><h3><a class="abre" data-jogo="{casa(j)}" href="{r}{j['slug']}/jogar/">{e(j['nome'])}</a></h3></div>
    <p class="mut" style="margin:0">{e(j['lema'])}</p>
    {pil}<div class="acoes"><a class="mais" href="{r}{j['slug']}/">Como se joga</a></div></div>
</article>"""


def pagina_rapido(j):
    r = '../'
    pai = next(x for x in JOGOS if x['slug'] == j['do'])
    regras = ''.join(f'<li>{e(x)}</li>' for x in j['regras'])
    modos = ''.join(f'<div class="caixa"><h3>{e(a)}</h3><p>{e(b)}</p></div>' for a, b in j['modos'])
    linhas = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in j['controlos'])
    outros = ''.join(cartao_rapido(o, r) for o in VISIVEIS if o is not j) + cartao(pai, r)
    corpo = f"""<div class="w" style="--c:{j['cor']}">
<div class="migalhas"><a href="{r}">Jogos</a> › {e(j['nome'])}</div>
<section class="jogo-hero"><div>
  <div class="gen" style="color:var(--ct);font-weight:800;text-transform:uppercase;letter-spacing:.07em;font-size:14px">{e(j['genero'])} · Jogo rápido</div>
  <h1>{e(j['nome'])}</h1><p class="lead mut" style="font-size:19px">{e(j['resumo'])}</p>
  <dl class="ficha"><dt>Preço</dt><dd>Grátis, sem conta</dd><dt>Idade</dt><dd>Para todas as idades</dd><dt>Partida</dt><dd>{j.get('partida', '2 a 5 minutos')}</dd><dt>Línguas</dt><dd>{len(LINGUAS)}: abre na do teu aparelho ou em inglês</dd></dl>
  <a class="bt p g" data-jogo="{casa(j)}" href="jogar/">Jogar agora</a><div class="qrp"><u data-qr="{casa(j)}/{j['slug']}/jogar/" data-t="116"></u><span><b>Joga no telemóvel</b><br>Aponta a câmara e entra</span></div></div>
  <a href="jogar/" aria-label="Jogar {e(j['nome'])}"><img class="capa" src="{r}{j['capa']}" alt="{e(j['nome'])}" width="1200" height="630"></a></section></div>
<section class="b" style="--c:{j['cor']}"><div class="w texto" style="margin-left:auto;margin-right:auto;max-width:1120px"><h2>Como se joga</h2><ol class="passos" style="max-width:760px">{regras}</ol></div></section>
<section class="b" style="--c:{j['cor']}"><div class="w"><h2>Três maneiras de jogar</h2><div class="tres">{modos}</div><p class="mut texto" style="margin-top:22px">{e(j['saber'])}</p></div></section>
<section class="b" style="--c:{j['cor']}"><div class="w"><h2>Comandos</h2><div style="overflow-x:auto"><table><thead><tr><th></th><th>Computador</th><th>Telemóvel</th></tr></thead><tbody>{linhas}</tbody></table></div>
<p class="mut" style="margin-top:16px">O progresso, o nível e os recordes ficam só no teu aparelho.</p></div></section>
<section class="b"><div class="w"><h2>Continua a jogar</h2><div class="grelha">{outros}</div></div></section>"""
    ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": j['nome'], "url": f"{BASE}/{j['slug']}/", "description": j['resumo'], "genre": j['genero'],
          "inLanguage": LINGUAS, "gamePlatform": ["Navegador", "Android", "iOS", "Windows", "macOS"], "applicationCategory": "Game", "operatingSystem": "Qualquer (navegador)",
          "image": f"{BASE}/{j['capa']}", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}}
    return pagina(f"{j['slug']}/", f"{j['nome']} — {j['lema']} | {NOME}", j['resumo'], corpo, imagem=j['capa'],
                  extra_head=f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n')


def casca(j):
    """A página do jogo em si: só a base comum e os ficheiros dele. O resto monta-se em rapidos/ecra.js."""
    s = ''.join(f'<script src="{x}"></script>\n' for x in ['../../rapidos/base.js', '../../rapidos/pub.js', '../../rapidos/qr.js', '../../rapidos/partilha.js', '../../rapidos/ecra.js', '../../rapidos/musica.js'] + j['scripts'])
    return f"""<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{e(j['nome'])} — jogar | {NOME}</title>
<meta name="description" content="{e(j['lema'])}">
<meta name="robots" content="noindex">
<link rel="canonical" href="{BASE}/{j['slug']}/">
<meta property="og:type" content="website"><meta property="og:title" content="{e(j['nome'])} | {NOME}"><meta property="og:description" content="{e(j['lema'])}"><meta property="og:image" content="{BASE}/{j['capa']}"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#07091a">
<script>(function(){{var t;try{{t=localStorage.getItem("gof-tema")}}catch(e){{}}if(t!=="claro"&&t!=="escuro")t=matchMedia("(prefers-color-scheme: light)").matches?"claro":"escuro";document.documentElement.dataset.tema=t;document.querySelector("meta[name=theme-color]").content=t==="claro"?"#eef0fa":"#07091a"}})()</script>
<link rel="icon" type="image/png" href="../../img/favicon.png{V_ICONE}">
<link rel="apple-touch-icon" href="../icone-180.png">
<meta name="apple-mobile-web-app-title" content="{e(j['nome'])}">
<script src="../../rapidos/subs.js"></script>
<script src="../../rapidos/casa.js"></script>
<script src="../../rapidos/lingua.js"></script>
<link rel="stylesheet" href="../../rapidos/base.css">
<style>:root{{--c:{j['cor']};--c2:{j['cor2']}}}</style>
</head>
<body>
{s}</body>
</html>
"""


def manifesto_jogo(j):
    """Manifesto da app de um Jogo rápido, para o endereço próprio dele."""
    ic = lambda n, t, **k: {'src': f"/{j['slug']}/{n}.png", 'sizes': f'{t}x{t}', 'type': 'image/png', **k}
    return json.dumps({
        'id': '/', 'name': j['nome'], 'short_name': j['nome'], 'description': j['lema'], 'lang': 'pt-PT', 'dir': 'ltr',
        'start_url': f"/{j['slug']}/jogar/", 'scope': '/', 'display_override': ['fullscreen', 'standalone'], 'display': 'standalone', 'orientation': 'any',
        'background_color': '#07091a', 'theme_color': '#07091a', 'categories': ['games', 'entertainment'],
        'prefer_related_applications': False, 'related_applications': [{'platform': 'webapp', 'url': f"{casa(j)}/{j['slug']}/app.webmanifest", 'id': casa(j) + '/'}],
        'icons': [ic('icone-192', 192), ic('icone-512', 512), ic('icone-mascara-512', 512, purpose='maskable')],
    }, ensure_ascii=False, indent=1) + '\n'


def estrelas():
    """A rota do Porão da Arca: as estrelas da página Aprender, por ordem de distância ao Sol."""
    nomes = {'61 Cyg': '61 Cygni', "Barnard's Star": 'Estrela de Barnard', "Luyten's Star": 'Estrela de Luyten', "Kapteyn's Star": 'Estrela de Kapteyn'}
    ordem = ['Sol', 'Proxima Centauri', 'Rigil Kentaurus', 'Toliman', "Barnard's Star", 'Wolf 359', 'Lalande 21185', 'Sirius', 'Ran', 'Ross 128', '61 Cyg', 'Procyon', "Luyten's Star",
             "Kapteyn's Star", 'Altair', 'Vega', 'Fomalhaut', 'Pollux', 'Arcturus', 'Capella', 'Castor', 'Aldebaran', 'Regulus', 'Mizar', 'Algol']
    d = {f['n']: f['r'] for f in CEU['lug']}
    assert set(ordem) == set(d), 'a rota e o ceu.json têm estrelas diferentes'
    L = [{'n': nomes.get(n, n), 'r': d[n]} for n in ordem]
    return '// Gerado por tools/gerar.py a partir de tools/ceu.json. Não editar à mão.\nconst ESTRELAS = ' + json.dumps(L, ensure_ascii=False, indent=1) + ';\nLINGUA.estrelas(ESTRELAS);\n'


# Jogos rápidos que já têm endereço próprio no Cloudflare (slug.gamesonfire.net). Só entram aqui depois de o endereço abrir:
# a partir daí, quem joga em gamesonfire.net é levado para lá com o progresso, e o jogo instala-se como app com o seu ícone.
SUBDOMINIOS = ['telhados', 'blocos', 'cartas', 'planetas', 'biberoes', 'azulejos']

# Ordem dos jogos em destaque no início. Os Jogos rápidos que aqui entram saem da secção de baixo, para não aparecerem duas vezes.
TOPO = ['calor-invictus', 'bellathor', 'last-round', 'telhados', 'skytravellers', 'human-kagoshico']
DESTAQUE = [next(x for x in JOGOS + VISIVEIS if x['slug'] == k) for k in TOPO]
RESTO = [x for x in VISIVEIS if x['slug'] not in TOPO]


def inicio():
    factos = [f for f in CEU['lug'] if f['n'] in ('Proxima Centauri', 'Algol', '61 Cyg')]
    nomes = {'61 Cyg': '61 Cygni', "Barnard's Star": 'Estrela de Barnard', "Luyten's Star": 'Estrela de Luyten', "Kapteyn's Star": 'Estrela de Kapteyn'}
    fx = ''.join(f'<div class="facto"><b>{e(nomes.get(f["n"], f["n"]))}</b><span class="mut">{e(f["r"])}</span></div>' for f in factos)
    corpo = f"""<div class="w">
<section class="hero">
  <h1>Escolhe um jogo e começa já.</h1>
  <p class="lead">{e(LEMA)} Todos abrem no navegador, e todos se podem instalar no telemóvel como uma app.</p>
  <p class="mut">O Calor Invictus, o Bellathor, o Last Round e os Jogos rápidos falam {len(LINGUAS)} línguas: abrem na do teu aparelho ou, se não a tivermos, em inglês. O Skytravellers e o Human Kagoshico são em português.</p>
  <p class="mut" lang="en">Free browser games in {len(LINGUAS)} languages. Calor Invictus, Bellathor, Last Round and the quick games open in your device's language, or in English.</p>
  <ul class="pilulas"><li>Telemóvel e computador</li><li>{len(LINGUAS)} línguas</li><li>Sem descarregar nada</li><li>{len(JOGOS) + len(VISIVEIS)} jogos</li></ul>
</section>
<div class="grelha dois" data-ordem>{''.join(cartao(j, '') if j in JOGOS else cartao_rapido(j, '', True) for j in DESTAQUE)}</div>
<section id="rapidos" style="scroll-margin-top:80px"><h2>Jogos rápidos</h2><p class="mut texto">Partidas de poucos minutos, com um dedo só. A dificuldade ajusta-se a ti e há um desafio novo todos os dias.</p>
<div class="grelha" data-ordem>{''.join(cartao_rapido(j, '') for j in RESTO)}</div></section>
<script>/* dos mais para os menos jogados nos últimos 30 dias. Usa logo a ordem da última visita; a nova só mexe nos cartões se ainda estiverem por ver */
{{const K='gof-ordem',G=[...document.querySelectorAll('[data-ordem]')],poe=L=>{{for(const g of G){{const A=[...g.children],p=a=>{{const i=L.indexOf(a.dataset.s);return i<0?99:i}};A.map((a,i)=>[p(a),i,a]).sort((x,y)=>x[0]-y[0]||x[1]-y[1]).forEach(x=>g.append(x[2]))}}}};
let a='';try{{a=localStorage.getItem(K)||'';if(a)poe(a.split(','))}}catch(e){{}}
fetch('https://salas.gamesonfire.net/jogos/top').then(r=>r.json()).then(d=>{{const L=d.jogos.map(x=>x.j),n=L.join();if(!n||n===a)return;try{{localStorage.setItem(K,n)}}catch(e){{}}if(!a||scrollY<80&&performance.now()<2500)poe(L)}}).catch(()=>{{}})}}</script>
{espaco('inicio', '')}
</div>
<section class="b"><div class="w tres" style="grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr))">
  <div class="caixa"><h2>Tens uma ideia para um jogo?</h2><p class="mut">Responde a umas perguntas curtas e nós vemos se dá para a fazer. Se der, o teu nome entra nos créditos.</p><a class="bt p" href="ideias/">Contar a ideia</a></div>
  <div class="caixa"><h2>Paga uma rodada ao criador</h2><p class="mut">A partir de 1 €. Em troca levas segredos dos teus jogos preferidos que o jogo nunca conta.</p><a class="bt s" href="rodada/">Pagar uma rodada</a></div>
</div></section>
<section class="b"><div class="w" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:34px;align-items:start">
  <div><h2>Aprende enquanto jogas</h2><p class="mut">No Skytravellers cada estrela do mapa existe mesmo. O jogo separa sempre o que a ciência sabe daquilo que é ficção — e juntámos os factos todos numa página.</p>
  <a class="bt s" href="aprender/" style="--c:#ffb02e">Ver os factos do céu</a></div>
  <div>{fx}</div>
</div></section>
<section class="b"><div class="w">
  <h2>Como uma app, sem loja</h2>
  <p class="mut texto">Os nossos jogos são aplicações web: abrem logo no navegador e, se quiseres, ficam com ícone no ecrã do telemóvel e abrem em ecrã inteiro.</p>
  <div class="tres" style="margin-top:18px">
    <div class="caixa"><h3>Android e computador</h3><p>No Chrome, Edge ou Samsung Internet, toca no jogo e depois em «Instalar».</p></div>
    <div class="caixa"><h3>iPhone e iPad</h3><p>No Safari, abre o jogo, toca em Partilhar e depois em «Adicionar ao ecrã principal».</p></div>
    <div class="caixa"><h3>Sem conta, se quiseres</h3><p>O Calor Invictus, o Bellathor, o Last Round e o Skytravellers jogam-se sem criar conta. O progresso fica no teu aparelho.</p></div>
  </div>
</div></section>"""
    ld = {"@context": "https://schema.org", "@type": "ItemList", "name": NOME,
          "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{BASE}/{'jogos/' if j in JOGOS else ''}{j['slug']}/", "name": j['nome']} for i, j in enumerate(DESTAQUE + RESTO)]}
    desc = f'Jogos grátis no navegador, no telemóvel e no computador. Quase todos em {len(LINGUAS)} línguas: abrem na do teu aparelho ou em inglês. Nada para descarregar.'
    site = {"@context": "https://schema.org", "@type": "WebSite", "name": NOME, "url": BASE + '/', "description": desc, "inLanguage": "pt-PT"}
    return pagina('', f'{NOME} — jogos grátis em {len(LINGUAS)} línguas, no telemóvel e no PC', desc, corpo, 'inicio',
                  extra_head=f'<script type="application/ld+json">{json.dumps([site, ld], ensure_ascii=False)}</script>\n')


def pagina_jogo(j):
    r = '../../'
    texto = ''.join(f'<p>{e(t)}</p>' for t in j['texto'])
    dest = ''.join(f'<div class="caixa"><h3>{e(a)}</h3><p>{e(b)}</p></div>' for a, b in j['destaques'])
    ctrl = ''
    if j['controlos']:
        linhas = ''.join(f'<tr><td>{e(a)}</td><td>{e(b)}</td><td>{e(c)}</td></tr>' for a, b, c in j['controlos'])
        ctrl = f"""<section class="b"><div class="w"><h2>Como se joga</h2>
<div style="overflow-x:auto"><table><thead><tr><th></th><th>Computador</th><th>Telemóvel</th></tr></thead><tbody>{linhas}</tbody></table></div></div></section>"""
    gal = ''.join(f'<figure><img src="{r}{s}" alt="{e(a)}" loading="lazy"><figcaption>{e(a)}</figcaption></figure>' for s, a in j['galeria'] if s != j['capa'])
    gal = f'<section class="b"><div class="w"><h2>Imagens</h2><div class="galeria">{gal}</div></div></section>' if gal else ''
    legal = ''
    if j.get('privacidade'):
        legal = f' As regras do jogo estão nos <a href="{j["termos"]}">termos</a> e na <a href="{j["privacidade"]}">política de privacidade</a> dele.'
    outros = ''.join(cartao(o, r) for o in JOGOS if o is not j)
    corpo = f"""<div class="w" style="--c:{j['cor']}">
<div class="migalhas"><a href="{r}">Jogos</a> › {e(j['nome'])}</div>
<section class="jogo-hero">
  <div>
    <div class="gen" style="color:var(--ct);font-weight:800;text-transform:uppercase;letter-spacing:.07em;font-size:14px">{e(j['genero'])} · {e(j['estado'])}</div>
    <h1>{e(j['nome'])}</h1>
    <p class="lead mut" style="font-size:19px">{e(j['resumo'])}</p>
    <dl class="ficha"><dt>Preço</dt><dd>{e(j['preco'])}</dd><dt>Idade</dt><dd>{e(j['idade'])}</dd><dt>Línguas</dt><dd>{f'{len(LINGUAS)}: abre na do teu aparelho ou em inglês' if j['slug'] in COM_LINGUAS else 'Português'}</dd><dt>Onde</dt><dd>Telemóvel e computador, no navegador</dd><dt>Endereço</dt><dd>{e(j['url'].replace('https://', ''))}</dd></dl>
    <a class="bt p g" data-jogo="{j['url']}" href="{j['url']}" rel="noopener">Jogar agora</a> 
  <div class="qrp"><u data-qr="{j['url']}" data-t="116"></u><span><b>Joga no telemóvel</b><br>Aponta a câmara e entra</span></div></div>
  <img class="capa" src="{r}{j['capa']}" alt="{e(j['nome'])}" width="1200" height="630">
</section>
</div>
<section class="b" style="--c:{j['cor']}"><div class="w"><h2>Sobre o jogo</h2><div class="texto">{texto}</div></div></section>
<section class="b" style="--c:{j['cor']}"><div class="w"><h2>O que tem de especial</h2><div class="tres">{dest}</div></div></section>
<div style="--c:{j['cor']}">{ctrl}</div>
{gal}
<section class="b" style="--c:{j['cor']}"><div class="w" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:34px">
  <div><h2>Instalar no telemóvel</h2><ol class="passos">
    <li>Abre <a href="{j['url']}">{e(j['url'].replace('https://', ''))}</a> no navegador do telemóvel.</li>
    <li><b>Android:</b> escolhe «Instalar e jogar» à entrada. <b>iPhone:</b> no Safari, toca em Partilhar e em «Adicionar ao ecrã principal».</li>
    <li>O ícone fica no ecrã e o jogo abre em ecrã inteiro, como uma app.</li></ol></div>
  {'<div><h2>Tens um café ou um bar?</h2><p class="mut">Imprime o cartaz «Procuram-se pistoleiros» em A4, com o nome da tua casa, e põe-no ao balcão. Quem apontar a câmara entra no Saloon: grátis, sem instalar nada.</p><p><a class="bt p" href="https://lastround.gamesonfire.net/?cartaz=cafe" rel="noopener">Imprimir o cartaz</a></p></div>' if j['slug'] == 'last-round' else ''}<div><h2>Idade e privacidade</h2><p class="mut">{e(j['idade'])}. {e(j['notas'])}{legal}</p></div>
</div></section>
<section class="b"><div class="w">{espaco('jogos', r)}<h2>Outros jogos</h2><div class="grelha">{outros}</div></div></section>"""
    ld = {"@context": "https://schema.org", "@type": "VideoGame", "name": j['nome'], "url": j['url'],
          "description": j['resumo'], "genre": j['genero'], "inLanguage": LINGUAS if j['slug'] in COM_LINGUAS else "pt-PT", "gamePlatform": ["Navegador", "Android", "iOS", "Windows", "macOS"],
          "applicationCategory": "Game", "operatingSystem": "Qualquer (navegador)", "image": f"{BASE}/{j['capa']}",
          "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}}
    return pagina(f'jogos/{j["slug"]}/', f'{j["nome"]} — {j["lema"]} | {NOME}', j['resumo'], corpo, imagem=j['capa'],
                  extra_head=f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n')


def aprender():
    nomes = {'61 Cyg': '61 Cygni', "Barnard's Star": 'Estrela de Barnard', "Luyten's Star": 'Estrela de Luyten',
             "Kapteyn's Star": 'Estrela de Kapteyn', 'Ran': 'Ran (Épsilon Eridani)'}
    est = ''.join(f'<div class="caixa"><b>{e(nomes.get(f["n"], f["n"]))}</b><p>{e(f["r"])}</p></div>' for f in CEU['lug'])
    obj = ''.join(f'<div class="caixa"><small>{e(TIPOS.get(m["k"], ""))} · {e(m["id"])}</small><b>{e(m["n"])}</b><p>{e(m["tx"])} Fica a {e(m["d"])} da Terra, na constelação {e(m["c"])}.</p></div>' for m in CEU['mes'])
    corpo = f"""<div class="w">
<section class="hero" style="padding-bottom:10px">
  <h1>Aprender o céu a jogar</h1>
  <p class="lead">Tudo o que o Skytravellers ensina numa só página: as estrelas vizinhas do Sol e as nebulosas e galáxias que aparecem nas viagens. São factos reais, resumidos por nós; a ficção do jogo fica de fora.</p>
</section>
<section style="padding:20px 0 40px"><h2>Estrelas que se visitam no jogo</h2>
  <p class="mut texto">A distância é em anos-luz: a distância que a luz percorre num ano, perto de 9,5 biliões de quilómetros. A estrela mais perto, Proxima Centauri, fica a 4,2 anos-luz — a luz dela que vemos hoje partiu há mais de quatro anos.</p>
  <div class="ceu">{est}</div></section>
{espaco('aprender', '../')}
<section class="b"><h2>Nebulosas, enxames e galáxias</h2>
  <p class="mut texto">Quando um salto passa perto de um destes objetos, o jogo pára cinco segundos para mostrar uma fotografia verdadeira, tirada por telescópios como o Hubble e os do ESO. Os códigos M vêm do catálogo de Charles Messier, de 1781.</p>
  <div class="ceu">{obj}</div></section>
<section class="b"><h2>De onde vêm os dados</h2>
  <p class="mut texto">As posições, cores e distâncias das 4060 estrelas vêm do catálogo HYG (astronexus, licença CC BY-SA 4.0), que junta os dados do satélite Hipparcos, do catálogo Yale e do Gliese. As fotografias vêm da Wikimedia Commons, com o crédito de cada observatório no próprio jogo.</p>
  <a class="bt p" style="--c:#ffb02e" href="https://skytravellers.gamesonfire.net">Viajar no Skytravellers</a></section>
</div>"""
    return pagina('aprender/', f'Aprender o céu a jogar: estrelas, nebulosas e galáxias | {NOME}',
                  'Factos reais sobre as estrelas vizinhas do Sol, nebulosas e galáxias, tal como aparecem no jogo Skytravellers.', corpo, 'aprender')


def sobre():
    corpo = f"""<div class="w texto"><section class="hero">
<h1>Sobre</h1>
<p class="lead">{e(NOME)} junta os jogos que fazemos em Portugal: jogos para o telemóvel e o computador, que abrem no navegador e se instalam como uma app.</p>
</section>
<p>Cada jogo tem um mundo e um público diferentes. O <a href="../jogos/calor-invictus/">Calor Invictus</a> é ação em mundo aberto, na cidade que escolheres. O <a href="../jogos/bellathor/">Bellathor</a> é um filme de assalto pelos telhados de Lisboa, sozinho ou com amigos. O <a href="../jogos/last-round/">Last Round</a> é um duelo do faroeste para decidir, à mesa, quem paga a rodada. O <a href="../jogos/skytravellers/">Skytravellers</a> é uma aventura espacial que ensina o céu verdadeiro. O <a href="../jogos/human-kagoshico/">Human Kagoshico</a> é uma simulação de vida, em que se cuida de um humano virtual até aos 21 anos.</p>
<p>O que os une é a forma de os fazer: escritos em português de Portugal, quase todos traduzidos em {len(LINGUAS)} línguas, sem obrigar a descarregar nada, com voz e som pensados para o telemóvel, e com a privacidade levada a sério. Nenhum dos jogos pede mais dados do que precisa, e os que se jogam sem conta guardam o progresso só no teu aparelho.</p>
<p>Gostamos de jogos que deixam alguma coisa quando se fecham. No Skytravellers isso é literal: cada estrela visitada traz um facto real, sempre separado da ficção. Os factos estão também na página <a href="../aprender/">Aprender</a>.</p>
<h2 style="margin-top:34px">Quem somos</h2>
<p>Os jogos são criados e mantidos por {e(RESPONSAVEL)}, em Portugal. Sugestões, erros encontrados e ideias para jogos novos são bem-vindos: escreve-nos pela página de <a href="../contacto/">contacto</a>.</p>
<div style="height:40px"></div></div>"""
    return pagina('sobre/', f'Sobre | {NOME}', f'Quem faz os jogos de {NOME} e porquê.', corpo, 'sobre')


def contacto():
    corpo = f"""<div class="w texto"><section class="hero">
<h1>Contacto</h1>
<p class="lead">Encontraste um erro, tens uma ideia ou uma pergunta sobre um dos jogos? Escreve-nos.</p>
</section>
<p class="mut">É uma ideia para um jogo novo? Usa antes a <a href="../ideias/">página das ideias</a>: as perguntas ajudam-nos a fazê-la.</p>
<p><a class="bt p" href="mailto:{EMAIL}">{EMAIL}</a></p>
<p class="mut">Respondemos normalmente em poucos dias. Para ajudar a resolver um erro, diz-nos o jogo, o aparelho (por exemplo, «Android, Chrome» ou «iPhone, Safari») e o que estavas a fazer quando aconteceu.</p>
<h2 style="margin-top:34px">Dados e privacidade</h2>
<p class="mut">Para pedir uma cópia ou a eliminação dos teus dados num jogo com conta, usa o mesmo endereço e diz qual é o jogo. As regras de cada jogo estão na política de privacidade dele; as deste site estão em <a href="../privacidade/">Privacidade</a>.</p>
<div style="height:40px"></div></div>"""
    return pagina('contacto/', f'Contacto | {NOME}', f'Como contactar quem faz os jogos de {NOME}.', corpo, 'contacto')


def anunciar():
    jogos = ', '.join(j['nome'] for j in JOGOS)
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:20px">
<h1>Anunciar no {e(NOME)}</h1>
<p class="lead">Chega a quem joga no telemóvel e no computador, em {len(LINGUAS)} línguas. A tua marca aparece ao lado dos nossos jogos ({e(jogos)}), num espaço marcado e sem confusão com o conteúdo.</p>
</section>
<section style="padding:10px 0 40px"><h2>Onde pode aparecer</h2><div class="precos">
  <div class="caixa"><h3>Destaque na página inicial</h3><p>Uma faixa larga logo a seguir aos jogos, a primeira coisa que se vê depois de escolher.</p><ul><li>Imagem 1200 × 300 (JPG ou PNG)</li><li>Uma ligação para o teu site</li></ul></div>
  <div class="caixa"><h3>Páginas dos jogos</h3><p>A mesma faixa no fim de cada página de jogo, onde se decide o que jogar a seguir.</p><ul><li>Imagem 1200 × 300</li><li>Nas três páginas ao mesmo tempo</li></ul></div>
  <div class="caixa"><h3>Página Aprender</h3><p>Para quem gosta de ciência: a faixa fica entre as estrelas e as galáxias.</p><ul><li>Imagem 1200 × 300</li><li>Bom para escolas, livros, telescópios e museus</li></ul></div>
  <div class="caixa"><h3>O teu jogo em destaque</h3><p>Fazes jogos para o navegador? O teu jogo pode ter um cartão e uma página aqui, como os nossos.</p><ul><li>Imagem, descrição e ligação</li><li>Combinamos a duração</li></ul></div>
</div></section>
<section class="b"><div class="texto">
<h2>Como funciona</h2>
<ol class="passos" style="--c:#ffb02e">
<li>Escreves-nos para <a href="mailto:{EMAIL}?subject=Anunciar%20no%20{e(NOME).replace(' ', '%20')}">{EMAIL}</a> com o que queres anunciar, o espaço e as datas.</li>
<li>Respondemos com o preço e a disponibilidade. Os espaços vendem-se à semana ou ao mês.</li>
<li>Envias a imagem e a ligação. O anúncio entra no dia combinado, com a etiqueta «Patrocinado» e o teu nome.</li>
</ol>
<h2 style="margin-top:34px">O que aceitamos</h2>
<p class="mut">Os nossos jogos são vistos por pessoas a partir dos 13 anos, por isso não aceitamos anúncios de apostas e jogos de fortuna ou azar, álcool, tabaco e vapes, conteúdo para adultos, armas, produtos de saúde com promessas de cura, esquemas de dinheiro rápido ou criptomoedas, nem propaganda política. Um anúncio diz com verdade o que oferece e leva a um site seguro. Podemos recusar um anúncio, ou retirá-lo, se não cumprir estas regras.</p>
<p class="mut">Os espaços patrocinados não usam cookies nem seguem quem os vê. Também há anúncios automáticos da Google no site, que são geridos pela Google e não fazem parte destes espaços.</p>
<p style="margin-top:22px"><a class="bt p" style="--c:#ffb02e" href="mailto:{EMAIL}">Pedir preços</a></p>
<p class="mut" style="font-size:14px">Se o botão não abrir o email, escreve para {EMAIL}.</p>
</div></section>
<div style="height:30px"></div></div>"""
    return pagina('anunciar/', f'Anunciar no {NOME}', f'Espaços publicitários no {NOME}: destaque na página inicial, nas páginas dos jogos e na página Aprender.', corpo, 'anunciar')



CONTAS = 'https://contas.gamesonfire.net'      # servidor das Contas Games on Fire (worker do Calor Invictus)


def avenca():
    planos = [('Mensal', '2,99 €', 'por mês'), ('Trimestral', '7,49 €', 'por 3 meses'), ('Semestral', '13,49 €', 'por 6 meses'), ('Anual', '24,99 €', 'por ano')]
    pl = ''.join(f'<div class="caixa"><h3>{a}</h3><p style="font-size:30px;font-weight:800;margin:6px 0">{b}</p><p class="mut">{c}, IVA incluído</p></div>' for a, b, c in planos)
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:20px">
<h1>A avença {e(NOME)}</h1>
<p class="lead">Todos os nossos jogos são grátis, com anúncios. A avença é uma só assinatura que tira os anúncios em todos eles, e dá alguns extras visuais.</p>
</section>
<section style="padding:10px 0 30px"><div class="precos">{pl}</div>
<p class="mut" style="margin-top:14px">As assinaturas renovam-se sozinhas e cancelam-se a qualquer momento; há também passes de 3 e de 12 meses que não renovam. Quem criar conta até 31 de dezembro de 2026 é Fundador e tem janeiro de 2027 grátis.</p></section>
<section class="b"><div class="texto">
<h2>A regra {e(NOME)}</h2>
<ol class="passos" style="--c:#ffb02e">
<li><b>Jogar é sempre grátis.</b> A história, os modos com amigos e tudo o que conta para ganhar abrem-se a jogar, nunca a pagar.</li>
<li><b>Pagar nunca ajuda a ganhar.</b> A avença e os acessórios só mudam o aspeto: a cor da nave, o rasto do motor, a decoração da casa. Os pontos e os rankings ganham-se a jogar.</li>
<li><b>Uma conta, todos os jogos.</b> A Conta {e(NOME)} é a mesma no Calor Invictus e no Skytravellers; no Human Kagoshico, entra com o mesmo email e a avença é reconhecida.</li>
<li><b>Menores de idade</b> só fazem compras com o acordo de quem tem a responsabilidade parental, e o que o tutor pagou nunca se perde em jogo.</li>
</ol>
<h2 style="margin-top:34px">O que dá em cada jogo</h2>
<ul class="mut">
<li><b>Calor Invictus:</b> sem anúncios.</li>
<li><b>Skytravellers:</b> sem anúncios, a pintura de Fundador e o rasto Aurora para a nave.</li>
<li><b>Human Kagoshico:</b> o mesmo que o Premium mensal: mais conversas por dia, mais horas de Turbo e uma vida acelerada a cada 30 dias. As vidas aceleradas têm rankings próprios e nunca dão mais pontos.</li>
</ul>
<p style="margin-top:22px"><a class="bt p" style="--c:#ffb02e" href="https://calor.gamesonfire.net/?conta" rel="noopener">Fazer a avença</a></p>
<p class="mut" style="font-size:14px">A avença faz-se na Conta {e(NOME)}, que abre no Calor Invictus. Os pagamentos são tratados pelo Stripe. As condições completas estão nos <a href="https://calor.gamesonfire.net/termos.html">termos</a>.</p>
</div></section>
<div style="height:30px"></div></div>"""
    return pagina('avenca/', f'Avença sem anúncios em todos os jogos | {NOME}',
                  f'Os jogos {NOME} são grátis com anúncios. Uma só avença, a partir de 2,99 € por mês, tira os anúncios em todos e nunca ajuda a ganhar.', corpo, 'avenca')


# ---------- ideias e rodada ao criador: escrevem-se em português, e a mesma página muda para inglês (data-en) num aparelho noutra língua
FICHA_CSS = """<style>.ficha-i{display:grid;gap:20px;max-width:720px}.ficha-i label,.ficha-i fieldset{display:grid;gap:7px;border:0;padding:0;margin:0;min-width:0}.ficha-i b{font-weight:700}.ficha-i small{color:var(--mut);font-size:15px;line-height:1.45}
.ficha-i input:not([type=radio]):not([type=checkbox]),.ficha-i textarea{font:inherit;color:var(--ink);background:var(--bg2);border:1px solid color-mix(in srgb,var(--ink) 34%,transparent);border-radius:12px;padding:12px 14px;width:100%;min-width:0;box-sizing:border-box}.ficha-i textarea{resize:vertical;min-height:96px}.ficha-i :is(input,textarea):focus-visible{outline:3px solid var(--ac);outline-offset:1px}
.esc{display:flex;flex-wrap:wrap;gap:8px}.esc label{display:block;position:relative}.esc input{position:absolute;opacity:0;inset:0;width:100%;height:100%;margin:0;cursor:pointer}.esc span{display:flex;align-items:center;min-height:46px;padding:0 16px;border:1px solid var(--line);border-radius:12px;background:var(--leve2);font-weight:650}.esc input:checked+span{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 20%,transparent)}.esc input:focus-visible+span{outline:3px solid var(--ac);outline-offset:2px}.esc input:disabled+span{opacity:.45}
.ficha-i .ac{display:grid;grid-template-columns:24px 1fr;gap:12px;align-items:start}.ac input{width:22px;height:22px;margin:2px 0 0;accent-color:var(--ac)}.msg{margin:0;font-weight:650}.msg:empty{margin-top:-14px}.msg.mau{color:color-mix(in srgb,#ff5a6e 75%,var(--ink))}.mel{position:absolute;left:-9999px}
.vals{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.vals label{position:relative;display:block}.vals input{position:absolute;inset:0;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}.vals span{display:grid;place-items:center;align-content:center;text-align:center;min-height:104px;padding:10px 6px;border:1px solid var(--line);border-radius:16px;background:var(--bg2);line-height:1.3}.vals b{font-size:27px;font-weight:850}.vals small{font-size:14px;color:var(--mut)}.vals input:checked+span{border-color:var(--ac);background:color-mix(in srgb,var(--ac) 20%,var(--bg2))}.vals input:focus-visible+span{outline:3px solid var(--ac);outline-offset:2px}
.seg{margin:0;padding:0;list-style:none;display:grid;gap:12px}.seg li{padding:0 0 12px;border-bottom:1px solid var(--line)}.seg li:last-child{border:0;padding:0}.dois-l{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:34px;align-items:start}[hidden]{display:none!important}</style>
"""
LINGUA_JS = """const PT=/^pt/i.test(navigator.language||'pt'),$=i=>document.getElementById(i),C='""" + CONTAS + """',tx=(p,n)=>PT?p:n;
if(!PT){document.documentElement.lang='en';for(const x of document.querySelectorAll('main [data-en]'))x.innerHTML=x.dataset.en;for(const x of document.querySelectorAll('main [data-en-ph]'))x.placeholder=x.dataset.enPh}
const pede=async(u,b)=>{const r=await fetch(C+u,b?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)}:{}),d=await r.json().catch(()=>({}));if(!r.ok)throw Error(PT&&d.erro||tx('Não foi possível agora. Tenta daqui a pouco.','That did not work. Please try again in a moment.'));return d};
"""


def t2(pt, en, tag='span', attrs=''):
    return f'<{tag}{" " + attrs if attrs else ""} data-en="{e(en)}">{pt}</{tag}>'


def rodada_bloco(r, curto=False):
    """O cartão da rodada: valores, botão e para que serve. Usa-se na página da rodada e ao lado das ideias."""
    vals = ''.join(f'<label><input type="radio" name="v" value="{v}"{" checked" if v == 300 else ""}><span><b>{v // 100} €</b>{t2(a, b, "small")}</span></label>'
                   for v, a, b in [(100, 'segredos de 1 jogo', 'secrets of 1 game'), (300, 'segredos de 3 jogos', 'secrets of 3 games'), (500, 'de todos os jogos', 'of every game')])
    return f"""<form id="rod" class="ficha-i" style="gap:14px">
<fieldset><legend class="mel">{t2('Valor', 'Amount')}</legend><div class="vals">{vals}</div></fieldset>
<label>{t2('Ou outro valor, em euros', 'Or another amount, in euros', 'b')}<input id="rodO" inputmode="decimal" autocomplete="off" maxlength="6" placeholder="7,50"></label>
<button class="bt p g" id="rodB" type="submit">{t2('Pagar a rodada', 'Buy the round')}</button>
<p class="msg" id="rodM" role="status"></p>
{t2(f'Pagamento único, tratado pelo Stripe: MB WAY, cartão e o que houver no teu país. Não vemos os dados do teu cartão. <a href="{r}rodada/#condicoes">Condições</a>', f'One-off payment handled by Stripe, with the methods available in your country. We never see your card details. <a href="{r}rodada/#condicoes">Conditions</a>', 'p', 'class="mut" style="font-size:15px;margin:0"')}
</form>"""


RODADA_JS = """{const f=$('rod'),o=$('rodO'),m=$('rodM'),b=$('rodB');o.oninput=()=>{if(o.value.trim())for(const x of f.v)x.checked=false};for(const x of f.v)x.onchange=()=>{o.value='';m.textContent=''};
const diz=(t,mau)=>{m.textContent=t;m.classList.toggle('mau',!!mau)},fecha=()=>{b.disabled=true;b.style.opacity=.5;diz(tx('As rodadas abrem em breve.','Rounds open soon.'))};
const ensaio=/[?&]ensaio/.test(location.search);pede('/rodada/jogos').then(d=>{if(ensaio&&d.ensaio)diz(tx('Ensaio: não se cobra nada.','Test: nothing is charged.'));else if(!d.aberta)fecha()}).catch(()=>{});
f.onsubmit=async e=>{e.preventDefault();const c=o.value.trim()?Math.round(parseFloat(o.value.replace(',','.'))*100):+f.v.value;if(!(c>=100&&c<=10000)){diz(tx('Escolhe um valor entre 1 € e 100 €.','Choose an amount between €1 and €100.'),1);return}
b.disabled=true;diz(tx('A abrir o pagamento…','Opening the payment…'));try{location.href=(await pede('/rodada/pagar',{cents:c,lingua:PT?'pt':'en',...(ensaio?{ensaio:1}:{})})).url}catch(x){diz(x.message,1);b.disabled=false}};
addEventListener('pageshow',e=>{if(e.persisted){b.disabled=false;diz('')}})}
"""


def ideias():
    def campo(k, n, pt, en, dpt='', den='', area=False, obrig=False, ph=('', '')):
        a = f'name="{k}" maxlength="{n}"{" required" if obrig else ""} placeholder="{e(ph[0])}" data-en-ph="{e(ph[1])}"'
        return f'<label>{t2(pt + ("" if obrig else " <small>(se quiseres)</small>"), en + ("" if obrig else " <small>(optional)</small>"), "b")}{t2(dpt, den, "small") if dpt else ""}{f"<textarea {a}></textarea>" if area else f"<input {a}>"}</label>'
    def escolhe(k, pt, en, L):
        return f'<fieldset><legend style="padding:0;margin-bottom:7px">{t2(pt, en, "b")}</legend><div class="esc">' + ''.join(f'<label><input type="radio" name="{k}" value="{e(a)}">{t2(a, b)}</label>' for a, b in L) + '</div></fieldset>'
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:26px">
{t2('Tens uma ideia para um jogo?', 'Got an idea for a game?', 'h1')}
{t2('Conta-nos. Não é preciso saber programar nem desenhar: respondes a umas perguntas curtas, e são elas que nos deixam transformar a ideia num jogo a sério.', 'Tell us. You do not need to code or draw: answer a few short questions, and they are what lets us turn an idea into a real game.', 'p', 'class="lead"')}
</section>
<form id="ide" class="ficha-i" novalidate>
{campo('titulo', 60, 'Como se chama?', 'What is it called?', 'Pode ser provisório.', 'A working title is fine.', obrig=True)}
{campo('frase', 200, 'O jogo numa frase', 'The game in one sentence', 'Como o dirias a um amigo no café.', 'As you would tell a friend.', True, True, ph=('Dois pistoleiros, um desenho com o dedo, e quem perder paga a rodada.', 'Two gunslingers, one finger pattern, and the loser buys the round.'))}
{campo('faz', 800, 'O que faz quem joga?', 'What does the player do?', 'Os gestos que se repetem: toca, arrasta, escolhe, foge… É a pergunta mais importante.', 'The moves that repeat: tap, drag, choose, escape… This is the most important question.', True, True)}
{campo('ganha', 500, 'Como se ganha? E como se perde?', 'How do you win? And lose?', area=True)}
{campo('graca', 500, 'Porque é que apetece jogar outra vez?', 'Why would you play it again?', 'Um recorde, um amigo para vencer, uma história, uma surpresa…', 'A record, a friend to beat, a story, a surprise…', True)}
{escolhe('jogadores', 'Joga-se como?', 'How is it played?', [('Sozinho', 'Alone'), ('A dois', 'Two players'), ('Em grupo', 'In a group'), ('Tanto faz', 'Any')])}
{escolhe('aparelho', 'Onde?', 'Where?', [('Telemóvel', 'Phone'), ('Computador', 'Computer'), ('Nos dois', 'Both')])}
{escolhe('tempo', 'Quanto dura uma partida?', 'How long is one game?', [('Um minuto', 'A minute'), ('5 a 10 minutos', '5 to 10 minutes'), ('Muito tempo', 'A long time')])}
{campo('parecido', 200, 'Parece-se com algum jogo ou filme?', 'Does it resemble a game or film?', 'Serve só para percebermos o ambiente: o teu jogo será diferente.', 'Only to understand the mood: yours will be different.')}
{campo('aspeto', 400, 'Como o imaginas?', 'How do you picture it?', 'O sítio, a época, as cores, a música.', 'The place, the era, the colours, the music.', True)}
{campo('nome', 40, 'O teu nome ou alcunha', 'Your name or nickname', 'Para te pormos nos créditos, se o jogo for feito.', 'So we can credit you if the game gets made.')}
<label>{t2('O teu email <small>(se quiseres)</small>', 'Your email <small>(optional)</small>', 'b')}{t2('Só para te fazermos uma pergunta ou dizermos que o jogo saiu.', 'Only to ask you a question or tell you the game is out.', 'small')}<input name="email" type="email" maxlength="120" autocomplete="email"></label>
<label class="mel" aria-hidden="true">Site<input name="site" tabindex="-1" autocomplete="off"></label>
<label class="ac"><input type="checkbox" name="aceito">{t2('A ideia é minha, e podem usá-la, mudá-la e publicá-la num jogo, sem pagamento. Se o jogo for feito a partir dela, o meu nome entra nos créditos. Podemos não a fazer, ou já ter uma parecida.', 'The idea is mine, and you may use, change and publish it in a game, without payment. If a game is made from it, my name goes in the credits. You may not make it, or may already have a similar one.')}</label>
<button class="bt p g" id="ideB" type="submit">{t2('Enviar a ideia', 'Send the idea')}</button>
<p class="msg" id="ideM" role="status"></p>
{t2('Se és menor, pede a quem toma conta de ti antes de deixares o teu email. O que fazemos com os dados está em <a href="../privacidade/">Privacidade</a>.', 'If you are a minor, ask a parent or guardian before leaving your email. What we do with your data is under <a href="../privacidade/">Privacy</a>.', 'p', 'class="mut" style="font-size:15px;margin:0"')}
</form>
<div class="caixa" id="ideF" hidden tabindex="-1" style="max-width:720px">{t2('Recebida. Obrigado!', 'Got it. Thank you!', 'h2')}{t2('Lemos todas. Se deixaste o email e precisarmos de saber mais, escrevemos-te.', 'We read every one. If you left your email and we need to know more, we will write.', 'p')}<button class="bt s" id="ideO" type="button">{t2('Tenho outra', 'I have another one')}</button></div>
</div>
<section class="b" style="margin-top:46px"><div class="w dois-l"><div>{t2('Ou paga uma rodada ao criador', 'Or buy the creator a round', 'h2')}{t2('Em troca levas logo os segredos dos jogos de que mais gostas: coisas que estão nas regras e que o jogo nunca conta.', 'In return you get the secrets of the games you like most, right away: things built into the rules that the game never tells you.', 'p', 'class="mut"')}</div>
{rodada_bloco('../')}</div></section>
<script>{LINGUA_JS}{RODADA_JS}{{const K='gof-ideia',f=$('ide'),m=$('ideM'),b=$('ideB'),tira=()=>Object.fromEntries(new FormData(f)),diz=(t,mau)=>{{m.textContent=t;m.classList.toggle('mau',!!mau)}};
// o rascunho fica neste aparelho, sem o email, para não se perder a meio
try{{const g=JSON.parse(localStorage.getItem(K)||'{{}}');for(const k in g)if(f.elements[k])f.elements[k].value=g[k]}}catch(e){{}}
f.oninput=()=>{{const d=tira();delete d.email;delete d.site;delete d.aceito;try{{localStorage.setItem(K,JSON.stringify(d))}}catch(e){{}}}};
f.onsubmit=async e=>{{e.preventDefault();const d=tira();for(const k of ['titulo','frase','faz'])if((d[k]||'').trim().length<3){{diz(tx('Falta responder a esta pergunta.','This question still needs an answer.'),1);f.elements[k].focus();return}}
if(!d.aceito){{diz(tx('Falta aceitar as condições.','Please accept the conditions.'),1);f.elements.aceito.focus();return}}if(d.email&&!f.elements.email.checkValidity()){{diz(tx('O email não parece certo.','That email does not look right.'),1);f.elements.email.focus();return}}
b.disabled=true;diz(tx('A enviar…','Sending…'));try{{await pede('/ideias',{{...d,aceito:true}});try{{localStorage.removeItem(K)}}catch(x){{}}f.reset();diz('');f.hidden=true;$('ideF').hidden=false;$('ideF').focus();$('ideF').scrollIntoView({{block:'center'}})}}catch(x){{diz(x.message,1)}}b.disabled=false}};
$('ideO').onclick=()=>{{f.hidden=false;$('ideF').hidden=true;f.elements.titulo.focus()}}}}</script>"""
    return pagina('ideias/', f'Tens uma ideia para um jogo? | {NOME}', 'Conta-nos a tua ideia de jogo em poucas perguntas. Se a fizermos, o teu nome entra nos créditos.', corpo, 'ideias', extra_head=FICHA_CSS, anuncios=False)


def rodada():
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:26px">
{t2('Paga uma rodada ao criador', 'Buy the creator a round', 'h1')}
{t2('Os jogos são feitos em Portugal, por um criador independente. Se te divertiste, paga-lhe uma rodada e leva segredos que o jogo nunca conta.', 'These games are made in Portugal by an independent creator. If you had fun, buy him a round and take home secrets the game never tells.', 'p', 'class="lead"')}
</section><div class="dois-l" style="padding-bottom:46px">{rodada_bloco('../')}
<div class="caixa">{t2('O que levas', 'What you get', 'h2')}<ul style="padding-left:20px;margin:0">
{t2('Entre 4 e 5 segredos por jogo: números das regras, atalhos e truques, tirados do próprio jogo.', '4 to 5 secrets per game: numbers from the rules, shortcuts and tricks, taken from the game itself.', 'li')}
{t2('Aparecem mal o pagamento é confirmado, numa página só tua.', 'They show up as soon as the payment is confirmed, on a page of your own.', 'li')}
{t2('Com 5 € ou mais, são os de todos os jogos, e os dos próximos também.', 'From €5 up, you get them for every game, and for the next ones too.', 'li')}
{t2('Não dão pontos nem vantagens escondidas: ganhar continua a ser contigo.', 'They give no points or hidden advantages: winning is still up to you.', 'li')}</ul></div></div></div>
<section class="b" id="condicoes" style="scroll-margin-top:70px"><div class="w texto">{t2('Condições', 'Conditions', 'h2')}
{t2(f'Vendido por {e(RESPONSAVEL)}, {EMAIL}. É um pagamento único, entre 1 € e 100 €, em troca dos segredos: não é uma assinatura. Quem não paga em euros vê o preço na sua moeda antes de confirmar.', f'Sold by {e(RESPONSAVEL)}, {EMAIL}. It is a single payment, between €1 and €100, in exchange for the secrets: not a subscription. If you do not pay in euros, you see the price in your currency before confirming.', 'p')}
{t2('São conteúdos digitais entregues de imediato. Ao pagar, pedes essa entrega e reconheces que perdes o direito de livre resolução de 14 dias. Se algo correr mal e não os receberes, escreve-nos e resolvemos ou devolvemos o dinheiro.', 'They are digital content delivered immediately. By paying, you ask for that delivery and accept that you lose the 14-day right of withdrawal. If something goes wrong and you do not get them, write to us and we will fix it or refund you.', 'p')}
{t2('Se és menor, só com o acordo de quem toma conta de ti.', 'If you are a minor, only with the agreement of a parent or guardian.', 'p')}</div></section>
<script>{LINGUA_JS}{RODADA_JS}</script>"""
    return pagina('rodada/', f'Paga uma rodada ao criador | {NOME}', f'Paga uma rodada ao criador dos jogos {NOME} e leva segredos que os jogos nunca contam.', corpo, 'rodada', extra_head=FICHA_CSS, anuncios=False)


def obrigado():
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:20px"><h1 id="obT">{t2('À tua!', 'Cheers!')}</h1><p class="lead" id="obP" role="status">{t2('A confirmar o pagamento…', 'Confirming the payment…')}</p></section>
<form id="esc" class="ficha-i" hidden style="max-width:900px"><fieldset><legend class="mel">{t2('Jogos', 'Games')}</legend><div class="esc" id="escL"></div></fieldset><button class="bt p g" id="escB" type="submit" disabled style="justify-self:start">{t2('Mostrar os segredos', 'Show the secrets')}</button></form>
<div id="segs" class="dois-l" style="gap:18px;margin-top:8px"></div>
<p class="mut" id="obN" hidden style="margin-top:22px">{t2('Guarda este endereço: é a tua página, e os segredos ficam cá. Se só tu os souberes, valem mais.', 'Keep this address: it is your page, and the secrets stay here. They are worth more if only you know them.')} <button class="bt s" id="obC" type="button" style="margin-top:10px">{t2('Copiar o endereço', 'Copy the address')}</button></p>
<div style="height:46px"></div></div>
<script>{LINGUA_JS}{{const K='gof-rodada';let s=new URLSearchParams(location.search).get('s')||'';try{{if(s)localStorage.setItem(K,s);else if(s=localStorage.getItem(K)||'')history.replaceState(null,'','?s='+encodeURIComponent(s))}}catch(e){{}}
const P=$('obP'),diz=t=>{{P.textContent=t}},el=(t,x,c)=>{{const n=document.createElement(t);if(x)n.textContent=x;if(c)n.className=c;return n}};let n=0;
function mostra(d){{const S=$('segs');S.replaceChildren(...d.segredos.map(j=>{{const c=el('div','','caixa'),u=el('ul','','seg');c.append(el('h2',j.nome));u.append(...j.s.map(x=>el('li',x)));c.append(u);return c}}));$('obN').hidden=!d.segredos.length;
const f=$('esc');f.hidden=!d.faltam;if(!d.faltam){{diz(tx('Obrigado pela rodada. Aqui tens os teus segredos.','Thanks for the round. Here are your secrets.'));return}}
const tem=d.segredos.map(x=>x.j);diz(d.faltam===1?tx('Obrigado pela rodada. Escolhe o jogo de que queres os segredos.','Thanks for the round. Pick the game whose secrets you want.'):tx('Obrigado pela rodada. Escolhe '+d.faltam+' jogos.','Thanks for the round. Pick '+d.faltam+' games.'));
$('escL').replaceChildren(...d.jogos.filter(j=>!tem.includes(j.j)).map(j=>{{const l=el('label'),i=el('input');i.type='checkbox';i.value=j.j;l.append(i,el('span',j.nome));return l}}));
const I=[...f.querySelectorAll('input')],v=()=>I.filter(i=>i.checked);f.onchange=()=>{{const k=v().length;for(const i of I)i.disabled=!i.checked&&k>=d.faltam;$('escB').disabled=k<1}};$('escB').disabled=true;
f.onsubmit=async e=>{{e.preventDefault();$('escB').disabled=true;try{{mostra(await pede('/rodada/segredos',{{s,lingua:PT?'pt':'en',jogos:v().map(i=>i.value)}}))}}catch(x){{diz(x.message);$('escB').disabled=false}}}}}}
async function ve(){{if(!s){{diz(tx('Esta página abre-se depois de pagares uma rodada.','This page opens after you buy a round.'));return}}
try{{const d=await pede('/rodada/segredos',{{s,lingua:PT?'pt':'en'}});if(d.estado==='pago')return mostra(d);if(d.estado==='expirado')return diz(tx('Este pagamento não chegou ao fim. Nada foi cobrado.','This payment was not completed. Nothing was charged.'));
diz(tx('A confirmar o pagamento… Se usaste MB WAY, aceita-o na app.','Confirming the payment… If it needs approval, accept it in your app.'));if(++n<60)setTimeout(ve,n<20?3000:8000);else diz(tx('Ainda não há confirmação. Volta a este endereço daqui a pouco.','No confirmation yet. Come back to this address in a while.'))}}
catch(x){{if(++n<4)setTimeout(ve,2500);else diz(tx('Não encontrámos este pagamento. Se pagaste, escreve-nos para {EMAIL}.','We could not find this payment. If you paid, write to {EMAIL}.'))}}}}
$('obC').onclick=async()=>{{try{{await navigator.clipboard.writeText(location.href);$('obC').textContent=tx('Copiado','Copied')}}catch(e){{$('obC').textContent=location.href}}}};ve()}}</script>"""
    return pagina('rodada/obrigado/', f'À tua! | {NOME}', 'Os segredos dos jogos, para quem pagou uma rodada ao criador.', corpo, 'rodada', extra_head='<meta name="robots" content="noindex">\n<meta name="referrer" content="no-referrer">\n' + FICHA_CSS, anuncios=False)


def rankings():
    corpo = f"""<div class="w"><section class="hero" style="padding-bottom:20px">
<h1>Rankings</h1>
<p class="lead">Os melhores jogadores de cada jogo. Só aparece o nome de jogador, e os pontos ganham-se a jogar: pagar nunca entra nestas contas.</p>
</section>
<section id="jogados" style="padding:10px 0 30px;--c:#ffb02e" hidden><h2>Os mais jogados</h2>
<p class="mut texto">A ordem dos últimos 30 dias, e também a ordem dos jogos na página inicial. Conta uma partida por visita, depois de 20 segundos a jogar.</p>
<ol class="rank" id="rkJogos"></ol></section>
<section style="padding:10px 0 30px;--c:#ff4fa3"><h2>Calor Invictus · quem concluiu o jogo mais vezes</h2>
<p class="mut texto">Conclui o jogo quem leva a casa do Estúdio até ao Palacete e chega aos 300 000 pontos. Em caso de empate, ganha quem precisou de menos tempo de jogo ativo.</p>
<ol class="rank" id="rkConcl"><li class="mut">A carregar…</li></ol></section>
<section class="b" style="--c:#ff4fa3"><h2>Calor Invictus · casas mais cobiçadas</h2>
<p class="mut texto">As casas com mais valor neste momento (recheio e peças fixas). É só uma montra: não dá prémios.</p>
<ol class="rank" id="rkCasas"><li class="mut">A carregar…</li></ol></section>
<section class="b" style="--c:#ffb02e"><h2>Skytravellers</h2>
<p class="mut texto">O ranking da viagem até à Nova Terra está a ser preparado.</p></section>
<section class="b" style="--c:#7b5cff"><h2>Human Kagoshico</h2>
<p class="mut texto">Cada geração (o mês em que a criança nasce) tem o seu ranking, e as vidas aceleradas têm rankings à parte. Vê-os dentro do jogo, no separador do ranking.</p>
<a class="bt s" href="https://kagoshico.gamesonfire.net" rel="noopener">Abrir o Human Kagoshico</a></section>
{espaco('rankings', '../')}
<div style="height:30px"></div></div>
<script>
{{const fmt=n=>Math.round(n).toLocaleString('pt-PT'),esc=t=>String(t).replace(/[<>&"]/g,''),hm=s=>Math.floor(s/3600)+' h '+String(Math.floor(s%3600/60)).padStart(2,'0')+' min';
const MOD={{estudio:'Estúdio',t1:'T1',t2:'T2',t3:'T3',palacete:'Palacete'}};
function encher(id,url,linha,vazio){{const ol=document.getElementById(id);
  fetch('{CONTAS}'+url).then(r=>r.json()).then(d=>{{const L=d.ranking||[];ol.innerHTML=L.length?L.map(linha).join(''):'<li class="mut">'+vazio+'</li>'}})
  .catch(()=>{{ol.innerHTML='<li class="mut">Não foi possível carregar agora. Tenta mais tarde.</li>'}})}}
const NJ={json.dumps({x['slug']: x['nome'] for x in JOGOS + VISIVEIS}, ensure_ascii=False)};
fetch('https://salas.gamesonfire.net/jogos/top').then(r=>r.json()).then(d=>{{const L=d.jogos.filter(x=>NJ[x.j]);if(!L.length)return;document.getElementById('rkJogos').innerHTML=L.map(x=>'<li><b>'+NJ[x.j]+'</b><span>'+fmt(x.n)+(x.n===1?' partida':' partidas')+'</span></li>').join('');document.getElementById('jogados').hidden=false}}).catch(()=>{{}});
encher('rkConcl','/casas/conclusoes',r=>'<li><b>'+esc(r.nome)+'</b><span>'+r.vezes+(r.vezes>1?' vezes':' vez')+' · melhor tempo '+hm(r.melhor)+'</span></li>','Ainda ninguém concluiu o jogo. Pode ser o teu nome o primeiro.');
encher('rkCasas','/casas/ranking',r=>'<li><b>'+esc(r.nome)+'</b><span>'+(MOD[r.modelo]||'')+' · '+fmt(r.valor)+' pontos</span></li>','Ainda não há casas.');}}
</script>"""
    return pagina('rankings/', f'Rankings dos jogos | {NOME}', f'Os melhores jogadores de cada jogo {NOME}: quem concluiu o Calor Invictus mais vezes e as casas mais cobiçadas.', corpo, 'rankings')

def privacidade():
    corpo = f"""<div class="w texto"><section class="hero">
<h1>Privacidade</h1>
<p class="lead">Este site mostra os jogos, leva-te até eles e tem alguns jogos rápidos. Não tem contas. Só recebemos dados teus se nos enviares uma ideia ou pagares uma rodada. Os únicos cookies são os dos anúncios da Google, e só com o teu consentimento.</p>
</section>
<p class="mut">Versão de {HOJE.day} de dezembro de {HOJE.year}.</p>
<h2>O que este site guarda</h2>
<p>Nas visitas, não guardamos nada sobre ti. Contamos quantas partidas tem cada jogo por dia, para os pôr por ordem: é só um número, sem saber de quem. Os Jogos rápidos, que se jogam aqui, guardam o progresso, o nível e os recordes só no teu navegador: não os recebemos. Nos Telhados podes desafiar um amigo com um link: leva o nome que escreveres e a tua corrida, vai só para quem o enviares, e nós não o recebemos. As páginas são ficheiros estáticos, servidos pela Cloudflare (Cloudflare Pages). Como qualquer servidor, a Cloudflare trata o endereço IP e os dados técnicos do pedido para entregar a página e proteger o serviço contra abusos; não os usamos para mais nada.</p>
<h2>Ideias de jogos</h2>
<p>Se nos enviares uma ideia, guardamos as respostas e, se os deixares, o teu nome e email, na base de dados da Cloudflare. Usamo-los só para avaliar a ideia, falar contigo sobre ela e pôr-te nos créditos. Um aviso com a ideia, sem o teu contacto, chega-nos por email através do Resend. O nome e o email são apagados ao fim de 12 meses, ou 30 dias depois de fecharmos a ideia. Para os apagares antes, escreve-nos. O rascunho do formulário fica só no teu navegador.</p>
<h2>Rodadas ao criador</h2>
<p>O pagamento é feito na página do Stripe, que trata o teu nome, email e dados de pagamento segundo a <a href="https://stripe.com/pt-pt/privacy">política de privacidade dele</a>. Vemos no Stripe quem pagou e quanto, porque a lei obriga a guardar as contas, mas nunca os dados do cartão. No nosso servidor fica só a referência do pagamento, o valor e os jogos que escolheste, para os teus segredos continuarem lá.</p>
<h2>Os jogos</h2>
<p>Cada jogo abre no seu próprio endereço e tem a sua política de privacidade, que é a que conta quando estás a jogar:</p>
<ul>
<li><b>Calor Invictus</b>: <a href="https://calor.gamesonfire.net/privacidade.html">política de privacidade</a>.</li>
<li><b>Bellathor</b>: sem conta; o progresso fica no teu navegador. Nas salas com amigos, o nome que escreveres, o aspeto do teu herói e os movimentos passam pelo nosso servidor (Cloudflare) para chegarem aos outros jogadores, e são apagados quando a sala fica vazia.</li>
<li><b>Last Round</b>: sem conta; as tuas escolhas ficam no teu navegador. Nas salas com amigos, o nome que escreveres, a personagem e os disparos passam pelo nosso servidor (Cloudflare) para chegarem aos outros jogadores, e são apagados quando a sala fica vazia. No Saloon aberto, onde se joga com quem aparecer, não há nomes, conversa livre, voz nem câmara: só a personagem e frases prontas. Se quiseres, a câmara tira uma foto e quatro expressões curtas para os cartazes e os duelos (a última a soprar o fumo do cano): só liga quando a pedires e não grava som. As tuas ficam guardadas só no teu aparelho, para os jogos seguintes, até as apagares no jogo, e podes guardá-las num ficheiro teu para as levar para outro aparelho; as de quem joga do outro lado do mesmo telemóvel apagam-se quando fechas o jogo. Numa sala, só passam pelo nosso servidor para quem já jogou contigo e também mostra a sua cara, e não ficam lá guardadas. Quem as vê pode guardá-las, por isso mostra-as só a quem conheces; se fores menor, pede primeiro a quem toma conta de ti.</li>
<li><b>Skytravellers</b>: sem conta; o progresso fica no teu navegador. As fotografias do céu carregam da Wikimedia Commons.</li>
<li><b>Human Kagoshico</b>: <a href="https://kagoshico.gamesonfire.net/privacidade.html">política de privacidade</a>.</li>
</ul>
<h2>Publicidade</h2>
<p><b>Anúncios da Google.</b> O site usa o Google AdSense para mostrar anúncios, o que nos ajuda a manter os jogos grátis. A Google, como responsável pelo tratamento, pode usar cookies e identificadores do aparelho para mostrar anúncios, medir o seu desempenho e evitar fraude. Na primeira visita aparece a mensagem de consentimento da Google: podes aceitar, recusar ou escolher por finalidade. Se recusares, podem aparecer anúncios não personalizados, que usam só cookies para limitar repetições e detetar fraude. Podes mudar a escolha a qualquer momento em «Cookies e anúncios», no fundo de cada página. Saber mais: <a href="https://policies.google.com/technologies/partner-sites?hl=pt-PT">como a Google usa os dados dos sites parceiros</a>.</p>
<p><b>Patrocínios.</b> Os espaços marcados «Patrocinado» são vendidos por nós e mostram sempre quem pagou. São imagens com uma ligação: não usam cookies nem nos dizem quem as viu.</p>
<h2>Responsável e contacto</h2>
<p>{e(RESPONSAVEL)} · <a href="mailto:{EMAIL}">{EMAIL}</a>. Tens o direito de apresentar reclamação à Comissão Nacional de Proteção de Dados (CNPD).</p>
<div style="height:40px"></div></div>"""
    return pagina('privacidade/', f'Privacidade | {NOME}', f'Como {NOME} trata os dados: sem contas; cookies só dos anúncios, com consentimento.', corpo)


def nao_encontrada():
    corpo = f"""<div class="w"><section class="hero"><h1>Esta página perdeu-se no espaço.</h1>
<p class="lead">O endereço não existe, ou mudou de sítio.</p><a class="bt p" href="/">Ver os jogos</a></section>
<div class="grelha">{''.join(cartao(j, '/') for j in JOGOS)}</div></div>"""
    p = pagina('', f'Página não encontrada | {NOME}', 'Página não encontrada.', corpo, raiz='/', anuncios=False)
    return p.replace(f'<link rel="canonical" href="{BASE}/">', '<meta name="robots" content="noindex">')


def escrever(caminho, txt):
    f = os.path.join(RAIZ, caminho)
    os.makedirs(os.path.dirname(f), exist_ok=True)
    open(f, 'w', encoding='utf-8').write(txt)


def versoes():
    """Põe ?v= em cada ficheiro dos Jogos rápidos. O Cloudflare manda guardá-los 4 horas; com outro endereço, a versão nova chega logo."""
    L = sorted(glob.glob(os.path.join(RAIZ, 'rapidos/**/*.*'), recursive=True) + glob.glob(os.path.join(RAIZ, '*/jogar/*.js')))
    v = hashlib.sha1(b''.join(open(f, 'rb').read() for f in L)).hexdigest()[:8]
    for f in glob.glob(os.path.join(RAIZ, '*/jogar/index.html')):
        t = open(f, encoding='utf-8').read()
        n = re.sub(r'((?:src|href)="(?!https?:)[^"?]+\.(?:js|css))(?:\?v=[0-9a-f]*)?"', rf'\1?v={v}"', t)
        if n != t:
            open(f, 'w', encoding='utf-8').write(n)


def imagens():
    try:
        import cairocffi as cairo
    except ImportError:
        print('Sem cairocffi: a imagem de partilha fica como estava.')
        return
    import math

    def fundo(c, w, h):
        g = cairo.LinearGradient(0, 0, w, h); g.add_color_stop_rgb(0, .09, .06, .22); g.add_color_stop_rgb(1, .03, .04, .1)
        c.set_source(g); c.paint()

    def rgb(hx): return tuple(int(hx[i:i + 2], 16) / 255 for i in (1, 3, 5))

    W, H = 1200, 630
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, W, H); c = cairo.Context(s); fundo(c, W, H)
    for k, cor in enumerate(CORES_LOGO):
        c.set_source_rgb(*rgb(cor)); c.arc(110 + k * 70, 150, 26, 0, 2 * math.pi); c.fill()
    c.select_font_face('DejaVu Sans', cairo.FONT_SLANT_NORMAL, cairo.FONT_WEIGHT_BOLD)
    c.set_source_rgb(.94, .95, 1); c.set_font_size(96); c.move_to(80, 330); c.show_text(NOME)
    c.set_font_size(38); c.set_source_rgb(.68, .71, .86)
    c.move_to(80, 410); c.show_text('Jogos grátis no telemóvel e no computador')
    # os nomes partem-se em linhas que cabem na imagem
    c.set_font_size(32); linhas = ['']
    for j in JOGOS:
        t = (linhas[-1] + ' · ' if linhas[-1] else '') + j['nome']
        if c.text_extents(t)[2] > W - 160: linhas.append(j['nome'])
        else: linhas[-1] = t
    for k, t in enumerate(linhas): c.move_to(80, 458 + k * 42); c.show_text(t)
    c.set_font_size(30); c.set_source_rgb(1, .69, .18); c.move_to(80, 560); c.show_text(BASE.replace('https://', ''))
    s.write_to_png(os.path.join(RAIZ, 'img/partilha.png'))


def app():
    """O site instala-se como app (PWA): manifesto e um service worker pequeno, que guarda as páginas para abrirem sem rede."""
    import json
    escrever('manifest.webmanifest', json.dumps({
        'name': NOME, 'short_name': NOME, 'description': 'Jogos grátis no telemóvel e no computador, quase todos em 15 línguas: Calor Invictus, Bellathor, Last Round, Telhados, Skytravellers, Human Kagoshico e mais.',
        'id': '/', 'lang': 'pt-PT', 'start_url': '/', 'scope': '/', 'display': 'standalone',
        # no computador, os jogos grandes abrem dentro do site instalado, sem barra (cada um confirma-o em /.well-known/web-app-origin-association)
        'scope_extensions': [{'type': 'origin', 'origin': j['url']} for j in JOGOS], 'background_color': '#07091a', 'theme_color': '#07091a',
        'icons': [{'src': '/img/app-192.png' + V_ICONE, 'sizes': '192x192', 'type': 'image/png'},
                  {'src': '/img/app-512.png' + V_ICONE, 'sizes': '512x512', 'type': 'image/png'},
                  {'src': '/img/app-mascara-512.png' + V_ICONE, 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}],
        # Deixa saber, no Android, quais destes jogos já estão instalados (cada jogo confirma-o no seu /.well-known/assetlinks.json).
        'related_applications': [{'platform': 'webapp', 'url': j['url'] + '/manifest.webmanifest', 'id': j['url'] + '/'} for j in JOGOS] + [{'platform': 'webapp', 'url': f"{casa(j)}/{j['slug']}/app.webmanifest", 'id': casa(j) + '/'} for j in RAPIDOS if j['slug'] in SUBDOMINIOS],
        'shortcuts': [{'name': j['nome'], 'url': j['url'], 'icons': [{'src': '/' + j['icone'], 'sizes': '128x128', 'type': 'image/png'}]} for j in JOGOS],
    }, ensure_ascii=False, indent=1))
    escrever('sw.js', """// Games on Fire: as páginas vêm da rede e guardam-se; sem rede, abre a cópia guardada.
// Só o próprio site: anúncios e jogos (outros endereços) passam ao lado.
const C = 'gof-""" + HOJE.isoformat() + """';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['/', '/img/app-192.png']))) });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const c = r.clone(); caches.open(C).then(x => x.put(e.request, c)) } return r })
    .catch(() => caches.match(e.request).then(r => r || caches.match('/'))));
});
""")


def main():
    imagens()
    app()
    escrever('index.html', inicio())
    for j in JOGOS:
        escrever(f'jogos/{j["slug"]}/index.html', pagina_jogo(j))
    escrever('.well-known/assetlinks.json', json.dumps([{'relation': ['delegate_permission/common.query_webapk'], 'target': {'namespace': 'web', 'site': x}}
             for x in [BASE + '/manifest.webmanifest'] + [f"{casa(j)}/{j['slug']}/app.webmanifest" for j in RAPIDOS if j['slug'] in SUBDOMINIOS]], indent=1) + '\n')
    escrever('rapidos/subs.js', '// Gerado por tools/gerar.py (SUBDOMINIOS). Não editar à mão.\nwindow.GOF_SUBS = ' + json.dumps(SUBDOMINIOS) + ';\n')
    for j in RAPIDOS:
        escrever(f'{j["slug"]}/index.html', pagina_rapido(j))
        escrever(f'{j["slug"]}/app.webmanifest', manifesto_jogo(j))
        if not j.get('mao'):
            escrever(f'{j["slug"]}/jogar/index.html', casca(j))
    escrever('rapidos/estrelas.js', estrelas())
    escrever('aprender/index.html', aprender())
    escrever('sobre/index.html', sobre())
    escrever('contacto/index.html', contacto())
    escrever('privacidade/index.html', privacidade())
    escrever('anunciar/index.html', anunciar())
    escrever('avenca/index.html', avenca())
    escrever('rankings/index.html', rankings())
    escrever('ideias/index.html', ideias())
    escrever('rodada/index.html', rodada())
    escrever('rodada/obrigado/index.html', obrigado())
    escrever('404.html', nao_encontrada())
    urls = [''] + [f'jogos/{j["slug"]}/' for j in JOGOS] + [f'{j["slug"]}/' for j in VISIVEIS] + ['aprender/', 'sobre/', 'contacto/', 'anunciar/', 'avenca/', 'rankings/', 'ideias/', 'rodada/', 'privacidade/']
    escrever('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
             ''.join(f'  <url><loc>{BASE}/{u}</loc><lastmod>{HOJE.isoformat()}</lastmod></url>\n' for u in urls) + '</urlset>\n')
    escrever('robots.txt', f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    escrever('ads.txt', f'google.com, {ADSENSE.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n')
    versoes()
    print('Site gerado:', len(urls), 'páginas')


if __name__ == '__main__':
    main()
