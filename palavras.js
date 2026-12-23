// Temas, palavras e dicas. Formato de cada linha: "Palavra|dica que só o impostor vê"
const TEMAS_TXT = {
"Objetos": `Guarda-chuva|Muita gente esquece por aí
Travesseiro|Cada um tem o seu preferido
Relógio|Olhamos várias vezes ao dia
Tesoura|Cuidado com as crianças
Espelho|Dá vontade de parar na frente
Chave|Perder é um problemão
Controle remoto|Some dentro de casa
Vela|Aparece em festas e em apagões
Escada|Tem quem tenha superstição
Mochila|Lembra escola e viagem
Ventilador|Barulhinho que ajuda a dormir
Panela|Faz barulho quando cai
Vassoura|Tem a ver com bruxas
Óculos|Mudam o rosto de uma pessoa
Celular|Difícil largar
Cadeado|Protege alguma coisa
Martelo|Pode machucar o dedo
Garrafa térmica|Companheira do trabalho
Sofá|Lugar de cochilo
Tapete|Sujeira pode se esconder ali
Lanterna|Boa para acampamento
Carteira|Fica no bolso ou na bolsa
Escova de dentes|Não se empresta
Pente|Usado antes de sair
Abajur|Combina com leitura
Mala|Sempre cabe mais uma coisa
Caneta|Emprestou, perdeu
Fone de ouvido|Vive embolando
Liquidificador|Acorda a casa inteira
Ferro de passar|Tarefa que muita gente evita
Balde|Útil em dia de chuva forte
Rede|Combina com preguiça
Isqueiro|Sempre some na roda de amigos
Agulha|Pequena e perigosa
Caderno|No começo do ano é caprichado
Despertador|Pouca gente gosta de ouvir
Varal|Fica cheio em dia de sol
Violão|Anima o churrasco
Bicicleta|Quem aprende não esquece
Cofre|Guarda o que tem valor`,
"Animais": `Cachorro|Tem muito na rua
Gato|Tem fama de independente
Elefante|Famoso pela memória
Girafa|Vê tudo de cima
Leão|Manda no pedaço
Macaco|Adora bagunça
Galinha|Comum no interior
Cavalo|Já foi muito usado como transporte
Tubarão|Virou vilão de cinema
Golfinho|Muito inteligente
Cobra|Muita gente tem pavor
Sapo|Aparece em contos de fada
Papagaio|Repete demais
Coruja|Gosta da noite
Tartaruga|Vive muitos anos
Coelho|Lembra uma data do ano
Porco|Tem fama de bagunceiro
Vaca|Tranquila no pasto
Formiga|Trabalha em equipe
Abelha|Pequena, mas impõe respeito
Borboleta|Passa por uma transformação
Aranha|Mora nos cantos
Barata|Causa gritaria em casa
Rato|Personagem de muitos desenhos
Pinguim|Anda de um jeito engraçado
Urso|Também existe de pelúcia
Lobo|Vive em bando
Raposa|Tem fama de esperta
Jacaré|Fica parado só observando
Capivara|Virou queridinha da internet
Tucano|Colorido e brasileiro
Onça|Já apareceu no dinheiro
Bicho-preguiça|Não tem pressa nenhuma
Camelo|Aguenta muito calor
Canguru|Vive do outro lado do mundo
Polvo|Bom em se esconder
Baleia|Difícil não notar
Morcego|Dorme de um jeito estranho
Pavão|Gosta de se exibir
Mosquito|Atrapalha o sono`,
"Frutas": `Melancia|Combina com calor
Banana|Fácil de levar na bolsa
Abacaxi|Dá trabalho para preparar
Morango|Aparece em muito doce
Uva|Aparece nas festas de fim de ano
Laranja|Muito comum no café da manhã
Limão|Faz careta
Manga|Tem um mito com leite
Maçã|Aparece em contos de fada
Pera|Tem o formato marcante
Mamão|Conhecida por ajudar o intestino
Goiaba|Vira um doce famoso
Maracujá|Lembra calma
Coco|Lembra praia
Abacate|Uns comem doce, outros salgado
Kiwi|Parece uma coisa por fora e outra por dentro
Pêssego|Tem na lata
Ameixa|Existe fresca e seca
Cereja|Fica em cima do bolo
Caju|Tem algo valioso junto
Acerola|Boa contra gripe, dizem
Jabuticaba|Nasce em lugar diferente
Pitanga|Comum em quintal
Graviola|Mais comum em suco
Tangerina|Deixa cheiro na mão
Melão|Refrescante e clarinha
Figo|Muito usado em compota
Caqui|Pode amarrar a boca
Açaí|Virou moda em todo o Brasil
Cupuaçu|Típico do Norte
Jaca|O cheiro se espalha
Carambola|Bonita quando cortada
Framboesa|Azedinha e delicada
Amora|Mancha a roupa
Romã|Usada em simpatia de Ano Novo
Tamarindo|Azedo que virou bala
Lichia|Aparece perto do Natal
Pitaya|Chama atenção na feira
Mirtilo|Pequeno e caro
Fruta-do-conde|Cheia de caroços`,
"Comidas": `Pizza|Pedido de fim de semana
Hambúrguer|Difícil comer sem sujeira
Feijoada|Pede um descanso depois
Coxinha|Estrela da festa
Pão de queijo|Orgulho de um estado
Brigadeiro|Some rápido da mesa
Lasanha|Almoço de domingo
Churrasco|Junta a família
Sushi|Divide opiniões
Pastel|Lembra feira
Tapioca|Aceita quase qualquer recheio
Macarrão|Salva quem não sabe cozinhar
Arroz|Quase todo dia
Farofa|Acompanha outra coisa
Moqueca|Dois estados brigam por ela
Acarajé|Tem na rua, com tradição
Estrogonofe|Tem sotaque estrangeiro
Batata frita|Ninguém come uma só
Pipoca|Faz barulho no preparo
Sorvete|Precisa comer rápido
Bolo de cenoura|A cobertura faz diferença
Pudim|Exige paciência
Omelete|Resolve um jantar rápido
Sopa|Boa para dia frio
Cachorro-quente|Cada cidade faz de um jeito
Empada|Esfarela
Canjica|Lembra festa junina
Pamonha|Passa um carro vendendo
Torresmo|Barulhento de comer
Cuscuz|Café da manhã nordestino
Panetone|Só aparece em uma época
Rabanada|Fim de ano na casa da avó
Salada|Começo de dieta
Purê de batata|Bem macio
Bacalhau|Caro e tradicional
Vatapá|Sabor da Bahia
Misto-quente|Lanche de padaria
Esfiha|Vem de longe, mas é popular
Nhoque|Tem um dia da sorte
Chocolate|Presente que agrada`,
"Profissões": `Médico|Letra difícil de entender
Professor|Precisa de paciência
Bombeiro|Sonho de muita criança
Policial|Usa uniforme
Cozinheiro|Trabalha no calor
Dentista|Dá medo em muita gente
Piloto|Precisa de muito treino
Motorista de aplicativo|Escuta muita história
Pedreiro|Trabalho pesado
Advogado|Fala bem
Juiz|Tem a palavra final
Cabeleireiro|Sabe das fofocas
Ator|Finge muito bem
Cantor|Vive viajando
Jogador de futebol|Carreira curta
Veterinário|Paciente que não fala
Astronauta|Longe de casa
Fotógrafo|Pede para repetir
Jornalista|Faz muitas perguntas
Eletricista|Qualquer erro dá susto
Encanador|Chamado na emergência
Programador|Passa horas sentado
Garçom|Precisa de boa memória
Padeiro|Acorda muito cedo
Agricultor|Depende do clima
Pescador|Tem fama de contar história
Mecânico|Mão sempre suja
Carteiro|Anda bastante
Palhaço|Uns amam, outros têm medo
Mágico|Não conta como faz
Detetive|Presta atenção em tudo
Enfermeiro|Faz plantão
Arquiteto|Imagina antes de existir
Costureira|Trabalha com medidas
Salva-vidas|Trabalha de olho nos outros
Barbeiro|Precisa de mão firme
Influenciador|Vive no celular
Porteiro|Conhece todo mundo
Coveiro|Trabalho silencioso
Árbitro|Sempre reclamam dele`,
"Lugares": `Praia|Tem que levar várias coisas
Escola|Tem hora para entrar e sair
Hospital|Ninguém quer ir
Aeroporto|Lugar de despedidas
Shopping|Dá para passar o dia inteiro
Cinema|Melhor em silêncio
Igreja|Cheia aos domingos
Cemitério|Silencioso
Supermercado|Não vá com fome
Academia|Muita gente paga e não vai
Restaurante|Alguém precisa escolher
Padaria|O cheiro convida
Farmácia|Tem uma em cada esquina
Parque de diversões|Tem fila e gritaria
Zoológico|Passeio de escola
Museu|Não pode tocar
Biblioteca|Fale baixo
Estádio|Muita emoção
Circo|Vem e vai embora
Fazenda|Bem longe do barulho
Floresta|Fácil de se perder
Deserto|Ninguém por perto
Castelo|Lembra histórias antigas
Prisão|Difícil de sair
Banco|Costuma ter fila
Hotel|Você não arruma a cama
Rodoviária|Gente com mala
Posto de gasolina|Parada rápida
Salão de beleza|Demora mais que o previsto
Dentista|Dá um friozinho na barriga
Cachoeira|A água nunca está boa
Ilha|Sonho de férias
Montanha|Cansa, mas vale a vista
Elevador|Silêncio constrangedor
Banheiro|Às vezes é urgente
Cozinha|Centro das conversas em casa
Lan house|Fez sucesso no passado
Feira|Gritaria de manhã cedo
Boate|Só funciona à noite
Espaço|Poucos já foram`,
"Esportes": `Futebol|Assunto de segunda-feira
Vôlei|Brasil costuma ir bem
Basquete|Altura ajuda
Tênis|Silêncio na hora do ponto
Natação|Pede fôlego
Boxe|Protege bem o rosto
Judô|Tem muito respeito e reverência
Surfe|Depende da natureza
Skate|Nasceu na rua
Ciclismo|Haja perna
Corrida|Basta começar
Maratona|Não é para qualquer um
Ginástica artística|Parece fácil na TV
Handebol|Comum na escola
Futsal|Tudo é mais rápido
Golfe|Lembra gente rica
Xadrez|Cansa a cabeça
Sinuca|Combina com bar
Boliche|Programa de turma
Pingue-pongue|Precisa de reflexo
Peteca|Tradição brasileira
Capoeira|Tem música junto
Jiu-jitsu|Tudo acontece no chão
Karatê|Tem no cinema
Hipismo|Não se faz sozinho
Esgrima|Parece coisa de filme antigo
Arco e flecha|Exige mira
Remo|Todo mundo no mesmo ritmo
Escalada|Não olhe para baixo
Paraquedismo|Precisa de coragem
Fórmula 1|Barulho e velocidade
Motocross|Termina todo sujo
Rúgbi|Muito contato
Beisebol|Famoso nos Estados Unidos
Futebol americano|Tem um show no intervalo
Queimada|Lembra recreio
Halterofilismo|Haja força
Patinação|Cair faz parte
Mergulho|Outro mundo
Salto com vara|Precisa de um acessório`,
"Filmes e séries": `Titanic|Todo mundo sabe o final
Harry Potter|Marcou uma geração
Homem-Aranha|Já teve vários atores
Batman|Prefere a noite
O Rei Leão|Faz chorar logo no começo
Frozen|A música grudou na cabeça
Shrek|Diferente dos contos comuns
Toy Story|Você olha diferente para o quarto
Jurassic Park|A ideia era boa, deu errado
Star Wars|Tem fãs muito dedicados
Vingadores|Muita gente junta
Velozes e Furiosos|Fala muito de família
Matrix|Faz duvidar da realidade
Avatar|Visual impressionante
Tropa de Elite|Cheio de frases famosas
Cidade de Deus|Brasileiro e premiado
O Auto da Compadecida|Comédia nordestina
Minha Mãe é uma Peça|Muita gente se identifica
Stranger Things|Clima dos anos 80
La Casa de Papel|Um plano bem detalhado
Round 6|Brincadeira perigosa
Breaking Bad|Uma pessoa comum que muda
Friends|Grupo inseparável
Game of Thrones|Final polêmico
The Walking Dead|Sobreviver é o objetivo
Chaves|Passou por décadas na TV
Os Simpsons|Dizem que prevê o futuro
Pokémon|Dá vontade de colecionar
Naruto|Não desiste nunca
Dragon Ball|Lutas longas
Procurando Nemo|Uma busca muito longa
Carros|Tem corrida
Up - Altas Aventuras|Começo muito triste
Esqueceram de Mim|Passa sempre no Natal
Piratas do Caribe|Aventura com muita água
O Senhor dos Anéis|Longa jornada
Barbie|Muita gente foi combinando a roupa
Coringa|Risada marcante
It - A Coisa|Pesadelo de criança
Wandinha|Séria demais`,
"Marcas": `Coca-Cola|Sabor que ninguém conseguiu copiar
McDonald's|Tem no mundo todo
Nike|Muito vista nos pés
Adidas|Concorrente famosa
Apple|Cara, mas desejada
Samsung|Tem de tudo na sua linha
Google|A gente usa sem perceber
YouTube|Você entra e perde a hora
Netflix|Combina com fim de semana
Instagram|Todo mundo parece feliz
WhatsApp|Todo brasileiro usa
TikTok|Vicia rápido
Uber|Mudou o jeito de sair
iFood|Salva quem está com fome
Nubank|Mudou uma coisa chata
Havaianas|Todo brasileiro já teve
Natura|Costuma ter revendedora
O Boticário|Presente de última hora
Magazine Luiza|Tem uma mascote virtual
Casas Bahia|Tem carnê na história
Shopee|Chega em casa uma surpresa
Mercado Livre|Vende de tudo
Fiat|Bem comum nas ruas
Volkswagen|Teve um clássico muito querido
Ferrari|Sonho de consumo
Honda|Muito vista em duas rodas
Lego|Dói quando pisa
PlayStation|Briga de irmãos
Nintendo|Personagens que todo mundo conhece
Disney|Lembra infância
Nescau|Café da manhã de criança
Toddy|Tem um rival antigo
Omo|Limpeza
Bombril|Mil utilidades
Guaraná Antarctica|Bem brasileiro
Red Bull|Para quem está cansado
Kibon|Bom no verão
Sadia|Na geladeira de muita gente
Garoto|Lembra o Espírito Santo
Bic|Barata e em todo lugar`,
"Países": `Brasil|Você conhece bem
Argentina|Rivalidade
Portugal|Conversa sem tradutor
Estados Unidos|Aparece muito no cinema
Japão|Mistura tradição e tecnologia
China|Fabrica muita coisa
Itália|Come-se muito bem
França|Lembra romance
Espanha|Festas animadas
Inglaterra|Pontualidade
Alemanha|Trouxe uma lembrança ruim em 2014
México|Comida ardida
Canadá|Leve um bom casaco
Austrália|Bichos assustadores
Egito|Muita história antiga
África do Sul|Já recebeu uma Copa
Índia|Muita gente e muita cor
Rússia|Enorme e gelada
Coreia do Sul|A música deles dominou o mundo
Grécia|Mitos e ilhas
Turquia|Fica entre dois mundos
Suíça|Tudo organizado
Holanda|Muita bicicleta
Bélgica|Doce de qualidade
Jamaica|Tem um ritmo famoso
Cuba|Carros antigos
Chile|Bem comprido
Peru|Tem um lugar famoso no alto
Colômbia|Café bom
Uruguai|Vizinho tranquilo
Paraguai|Muita gente vai fazer compras
Bolívia|Falta ar para jogar bola
Angola|Também entende a nossa língua
Marrocos|Surpreendeu em uma Copa
Emirados Árabes|Muito luxo
Israel|Turismo de fé
Noruega|Céu que impressiona
Islândia|Parece outro planeta
Irlanda|Festa em março
Tailândia|Praias de cartão-postal`,
"Corpo humano": `Cabelo|Cada um cuida do seu jeito
Olho|Entrega o que a pessoa sente
Nariz|Fica pior no frio
Boca|Usada o dia todo
Orelha|Pode ter enfeite
Dente|Pode doer muito
Língua|Dói quando queima
Pescoço|Sofre com o celular
Ombro|Bom para apoiar um amigo
Braço|Muito treinado na academia
Cotovelo|Bater dá choque
Mão|Diz muito em uma conversa
Dedo|Tem mais de um
Unha|Tem quem coma
Barriga|Reclama com barulho
Umbigo|Todo mundo tem, ninguém usa
Costas|Difícil de alcançar
Joelho|Vive ralado na infância
Pé|Trabalha o dia inteiro
Calcanhar|Ponto fraco famoso
Coração|Acelera com emoção
Cérebro|Não para nem dormindo
Pulmão|Trabalha sozinho
Estômago|Sofre depois de festa
Osso|Só se nota quando quebra
Músculo|Dói no dia seguinte
Sangue|Tem gente que desmaia
Pele|Precisa de proteção
Sobrancelha|Mostra surpresa
Cílios|Dizem que dá para fazer pedido
Barba|Coça no começo
Bigode|Voltou à moda
Testa|Franze com a preocupação
Bochecha|As tias adoram
Queixo|Cai quando há surpresa
Rim|Precisa de água
Fígado|Sofre com exageros
Coluna|Reclama com a idade
Bumbum|Ajuda a descansar
Tornozelo|Fácil de torcer`,
"Transportes": `Carro|Sonho aos dezoito anos
Moto|Rápida no trânsito
Ônibus|Costuma vir cheio
Avião|Dá medo em muita gente
Trem|Segue sempre o mesmo caminho
Metrô|Não pega trânsito
Navio|Viagem demorada
Barco|Balança
Helicóptero|Muito barulho
Caminhão|Muitos dias na estrada
Táxi|Já foi mais usado
Bicicleta|Exercício no caminho
Patinete|Moda nas cidades grandes
Skate|Exige equilíbrio
Foguete|Contagem regressiva
Submarino|Não é para quem tem claustrofobia
Balão|Silencioso e bonito
Jet ski|Lembra verão
Canoa|Precisa de braço
Trator|Vive no interior
Ambulância|Abra caminho
Viatura|Muita gente fica nervosa ao ver
Caminhão de bombeiros|As crianças adoram
Van|Leva a turma toda
Kombi|Cheia de história
Fusca|Tem brincadeira quando passa
Limusine|Chique demais
Carroça|Bem antiga
Cavalo|Precisa comer
Teleférico|Boa vista
Bonde|Lembra cidade antiga
Triciclo|Primeira conquista de criança
Quadriciclo|Aventura no fim de semana
Cadeira de rodas|Ajuda na independência
Elevador|Só tem duas direções
Escada rolante|Tem no shopping
Lancha|Lembra gente rica
Balsa|Leva até carro
Asa-delta|Para corajosos
Carro de som|Impossível ignorar`
};
const TEMAS = Object.fromEntries(Object.entries(TEMAS_TXT).map(([t, s]) => [t, s.split("\n").map(l => l.split("|"))]));
