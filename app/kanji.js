// Ordem de estudo: uma peça que também é kanji vem sempre antes de quem a usa.
// As histórias são originais e servem para memorizar; nem sempre são a origem histórica.

// "texto|kana|romaji|significado"
function word(line) {
  const [text, kana, romaji, meaning] = line.split('|');
  return { text, kana, romaji, meaning };
}

// parts: "peça nome, peça nome". Vazio quando o kanji nasce de um desenho.
// A primeira palavra é a principal, usada no botão Ouvir.
function k(id, keyword, parts, story, ...words) {
  return {
    id, keyword, story,
    parts: parts ? parts.split(', ').map((p) => ({ glyph: p[0], name: p.slice(2) })) : [],
    words: words.map(word),
  };
}

export const KANJI = [
  k('一', 'um', '', 'Um único traço deitado, como um dedo na horizontal.', '一つ|ひとつ|hitotsu|um (coisas)', '一月|いちがつ|ichigatsu|janeiro'),
  k('二', 'dois', '', 'Dois traços, um sobre o outro, como dois dedos.', '二つ|ふたつ|futatsu|dois (coisas)', '二月|にがつ|nigatsu|fevereiro'),
  k('三', 'três', '', 'Três traços empilhados. É só contar.', '三つ|みっつ|mittsu|três (coisas)', '三月|さんがつ|sangatsu|março'),
  k('上', 'em cima', '', 'A linha de baixo é o chão. Tudo o que importa está acima dela.', '上|うえ|ue|em cima', '上手|じょうず|jōzu|habilidoso'),
  k('下', 'embaixo', '', 'A linha de cima é o teto. O resto fica pendurado abaixo dela.', '下|した|shita|embaixo', '下手|へた|heta|sem habilidade'),
  k('口', 'boca', '', 'Uma boca bem aberta, que ficou quadrada porque os traços são retos.', '口|くち|kuchi|boca', '入口|いりぐち|iriguchi|entrada', '出口|でぐち|deguchi|saída'),
  k('日', 'sol', '', 'O sol era um círculo com um ponto no meio. Com o tempo virou uma caixa com um traço. Também significa "dia".', '日|ひ|hi|sol, dia', '日曜日|にちようび|nichiyōbi|domingo', '日本|にほん|nihon|Japão'),
  k('月', 'lua', '', 'Uma lua crescente em pé, com duas nuvens finas passando na frente. Também significa "mês".', '月|つき|tsuki|lua', '月曜日|げつようび|getsuyōbi|segunda-feira'),
  k('目', 'olho', '', 'Um olho virado de lado. Os dois traços internos marcam a íris.', '目|め|me|olho', '目的|もくてき|mokuteki|objetivo'),
  k('田', 'arrozal', '', 'Um campo de arroz visto do alto, dividido em quatro canteiros.', '田んぼ|たんぼ|tanbo|arrozal', '水田|すいでん|suiden|arrozal alagado'),
  k('十', 'dez', '', 'Dois traços cruzados. Pense no X romano, que também vale dez, girado até ficar em pé.', '十|じゅう|jū|dez', '十日|とおか|tōka|dia dez'),
  k('古', 'velho', '十 dez, 口 boca', 'Uma história que já passou por dez bocas só pode ser velha.', '古い|ふるい|furui|velho (coisas)', '中古|ちゅうこ|chūko|usado, de segunda mão'),
  k('明', 'claro', '日 sol, 月 lua', 'Junte o sol e a lua no mesmo céu: não sobra nenhum canto escuro.', '明るい|あかるい|akarui|claro, iluminado', '明日|あした|ashita|amanhã'),
  k('人', 'pessoa', '', 'Uma pessoa de lado, dando um passo. Só se veem as duas pernas.', '人|ひと|hito|pessoa', '日本人|にほんじん|nihonjin|pessoa japonesa', '三人|さんにん|sannin|três pessoas'),
  k('大', 'grande', '一 um, 人 pessoa', 'Uma pessoa estica os braços em uma linha reta para mostrar: "era deste tamanho!"', '大きい|おおきい|ōkii|grande', '大学|だいがく|daigaku|universidade'),
  k('小', 'pequeno', '', 'Alguém encolhido, com os braços colados ao corpo. É o contrário de 大, de braços abertos.', '小さい|ちいさい|chiisai|pequeno', '小学生|しょうがくせい|shōgakusei|aluno do primário'),
  k('中', 'meio', '口 boca, 丨 bastão', 'Um bastão atravessa a boca exatamente pelo meio.', '中|なか|naka|dentro, meio', '中国|ちゅうごく|chūgoku|China'),
  k('山', 'montanha', '', 'Três picos lado a lado. O do meio é o mais alto.', '山|やま|yama|montanha', '火山|かざん|kazan|vulcão', '富士山|ふじさん|fujisan|Monte Fuji'),
  k('川', 'rio', '', 'Três fios de água correndo para baixo entre as margens.', '川|かわ|kawa|rio', '小川|おがわ|ogawa|riacho'),
  k('石', 'pedra', '厂 penhasco, 口 boca', 'Do penhasco se solta um bloco e cai na boca da caverna: uma pedra.', '石|いし|ishi|pedra', '宝石|ほうせき|hōseki|pedra preciosa'),
  k('火', 'fogo', '', 'Uma fogueira: a chama no centro e uma faísca saltando de cada lado.', '火|ひ|hi|fogo', '火曜日|かようび|kayōbi|terça-feira'),
  k('水', 'água', '', 'Uma corrente no centro, com respingos para os dois lados.', '水|みず|mizu|água', '水曜日|すいようび|suiyōbi|quarta-feira', 'お水|おみず|omizu|água (para beber)'),
  k('土', 'terra', '十 dez, 一 um', 'Dez sementes plantadas em um só chão: é preciso boa terra.', '土|つち|tsuchi|terra, solo', '土曜日|どようび|doyōbi|sábado'),
  k('木', 'árvore', '', 'O tronco em pé, os galhos na horizontal e as raízes abrindo para baixo.', '木|き|ki|árvore', '木曜日|もくようび|mokuyōbi|quinta-feira'),
  k('林', 'bosque', '木 árvore, 木 árvore', 'Duas árvores lado a lado já formam um bosque.', '林|はやし|hayashi|bosque', '山林|さんりん|sanrin|montanhas e matas'),
  k('森', 'floresta', '木 árvore, 木 árvore, 木 árvore', 'Com três árvores já não se vê a saída: é uma floresta.', '森|もり|mori|floresta', '森林|しんりん|shinrin|floresta, mata'),
  k('本', 'livro', '木 árvore, 一 um', 'Um traço marca a base da árvore: a raiz. O livro é a raiz do conhecimento, e o papel vem da árvore.', '本|ほん|hon|livro', '日本語|にほんご|nihongo|língua japonesa'),
  k('休', 'descanso', '亻 pessoa, 木 árvore', 'Uma pessoa encostada em uma árvore, aproveitando a sombra. (亻 é 人 espremido na lateral.)', '休む|やすむ|yasumu|descansar', '休日|きゅうじつ|kyūjitsu|dia de folga'),
  k('体', 'corpo', '亻 pessoa, 本 livro', 'O corpo é o livro da pessoa: cada cicatriz é uma página.', '体|からだ|karada|corpo', '体力|たいりょく|tairyoku|resistência física'),
  k('女', 'mulher', '', 'O desenho antigo mostrava uma mulher sentada, com os braços cruzados à frente. Restaram só os traços que se cruzam.', '女の人|おんなのひと|onna no hito|mulher', '女性|じょせい|josei|mulher (formal)'),
  k('子', 'criança', '', 'Um bebê enrolado na manta: a cabeça grande, os bracinhos abertos e uma perna só.', '子ども|こども|kodomo|criança', '女子|じょし|joshi|menina'),
  k('好', 'gostar', '女 mulher, 子 criança', 'Uma mulher abraça a criança e não quer mais soltar. Isso é gostar.', '好き|すき|suki|gostar', '大好き|だいすき|daisuki|adorar'),
  k('力', 'força', '', 'Um braço dobrado mostrando o músculo.', '力|ちから|chikara|força', '協力|きょうりょく|kyōryoku|cooperação'),
  k('男', 'homem', '田 arrozal, 力 força', 'Toda a força dele fica no arrozal, de sol a sol: o homem do campo.', '男の人|おとこのひと|otoko no hito|homem', '男性|だんせい|dansei|homem (formal)'),
  k('王', 'rei', '一 um, 土 terra', 'Só um está acima de toda a terra: o rei.', '王|おう|ō|rei', '王子|おうじ|ōji|príncipe'),
  k('玉', 'joia', '王 rei, 丶 gota', 'Da cintura do rei pende uma gota brilhante: a joia. Também se usa para bolas e coisas redondas.', '玉|たま|tama|bola, esfera', '目玉|めだま|medama|globo ocular'),
  k('国', 'país', '囗 cerca, 玉 joia', 'O país é a joia que todos protegem com uma cerca em volta: a fronteira.', '国|くに|kuni|país', '外国|がいこく|gaikoku|país estrangeiro'),
  k('門', 'portão', '', 'Um portão de duas folhas, como nas portas de faroeste.', '門|もん|mon|portão', '専門|せんもん|senmon|especialidade'),
  k('間', 'intervalo', '門 portão, 日 sol', 'A luz do sol passa pela fresta do portão. Essa fresta é o intervalo entre as folhas.', '間|あいだ|aida|intervalo, entre', '時間|じかん|jikan|tempo, hora'),
  k('耳', 'orelha', '', 'O contorno de uma orelha, com as dobras por dentro.', '耳|みみ|mimi|orelha', '耳鼻科|じびか|jibika|otorrino'),
  k('聞', 'ouvir', '門 portão, 耳 orelha', 'Alguém cola a orelha no portão para ouvir a conversa do outro lado.', '聞く|きく|kiku|ouvir, perguntar', '新聞|しんぶん|shinbun|jornal'),
  k('言', 'dizer', '口 boca', 'As linhas acima da boca são as palavras subindo no ar.', '言う|いう|iu|dizer', '言葉|ことば|kotoba|palavra'),
  k('五', 'cinco', '', 'Parece um algarismo 5 de linhas retas, preso entre o chão e o teto.', '五つ|いつつ|itsutsu|cinco (coisas)', '五月|ごがつ|gogatsu|maio'),
  k('語', 'idioma', '言 dizer, 五 cinco, 口 boca', 'Dizer a mesma coisa com cinco bocas diferentes: cada uma fala um idioma.', '日本語|にほんご|nihongo|língua japonesa', '英語|えいご|eigo|inglês'),
  k('行', 'ir', '', 'O desenho antigo era um cruzamento visto de cima. Quem chega ali escolhe para onde ir.', '行く|いく|iku|ir', '銀行|ぎんこう|ginkō|banco'),
  k('見', 'ver', '目 olho, 儿 pernas', 'Um olho com pernas: ele anda por aí querendo ver tudo.', '見る|みる|miru|ver', '意見|いけん|iken|opinião'),
  k('学', 'estudo', '⺍ faíscas, 冖 cobertura, 子 criança', 'Debaixo da cobertura, uma criança pensa tanto que saem faíscas pelo telhado.', '学ぶ|まなぶ|manabu|aprender', '大学|だいがく|daigaku|universidade'),
  k('校', 'escola', '木 árvore, 交 cruzar', 'Antes de haver prédio, os caminhos dos alunos se cruzavam debaixo da árvore: ali era a escola.', '学校|がっこう|gakkō|escola', '高校|こうこう|kōkō|ensino médio'),
  k('車', 'carro', '', 'Uma carroça vista de cima: as rodas nas pontas, o eixo no centro e a cabine no meio.', '車|くるま|kuruma|carro', '電車|でんしゃ|densha|trem'),
  k('雨', 'chuva', '', 'Pela janela se veem quatro gotas caindo da nuvem.', '雨|あめ|ame|chuva', '大雨|おおあめ|ōame|chuva forte'),
  k('電', 'eletricidade', '雨 chuva, 日 sol com cauda', 'No meio da chuva, algo brilha como o sol e deixa uma cauda: um raio, pura eletricidade.', '電話|でんわ|denwa|telefone', '電気|でんき|denki|eletricidade, luz'),
  k('話', 'conversa', '言 dizer, 舌 língua', 'Para dizer tanta coisa, a língua não para: é uma boa conversa.', '話す|はなす|hanasu|falar, conversar', '会話|かいわ|kaiwa|conversa'),
  k('食', 'comer', '人 pessoa, 良 bom', 'O que uma pessoa considera bom na vida? Comer.', '食べる|たべる|taberu|comer', '食堂|しょくどう|shokudō|refeitório'),
  k('飲', 'beber', '食 comer, 欠 falta', 'Você acabou de comer e sente que falta algo: beber.', '飲む|のむ|nomu|beber', '飲み物|のみもの|nomimono|bebida'),
  k('手', 'mão', '', 'O pulso embaixo e os dedos abertos para os lados.', '手|て|te|mão', '手紙|てがみ|tegami|carta'),
  k('足', 'pé', '口 boca', 'A caixa em cima é o joelho. Dela descem a perna e o pé, pronto para o próximo passo.', '足|あし|ashi|pé, perna', '足りる|たりる|tariru|ser suficiente'),
  k('生', 'vida', '', 'Uma planta rompe o solo e abre as primeiras folhas: é a vida começando.', '生きる|いきる|ikiru|viver', '学生|がくせい|gakusei|estudante'),
  k('先', 'antes', '牛 vaca, 儿 pernas', 'A vaca ganhou pernas de gente e saiu correndo. Chegou antes de todo mundo.', '先|さき|saki|antes, à frente', '先生|せんせい|sensei|professor'),
  k('時', 'hora', '日 sol, 寺 templo', 'Quando o sol toca o telhado do templo, o sino anuncia a hora.', '時|とき|toki|momento, quando', '時計|とけい|tokei|relógio'),
  k('花', 'flor', '艹 grama, 化 transformação', 'A grama passa por uma transformação e um dia vira flor.', '花|はな|hana|flor', '花火|はなび|hanabi|fogos de artifício'),
];

// Número de traços ao escrever à mão.
const COUNTS = '一1二2三3上3下3口3日4月4目5田5十2古5明8人2大3小3中4山3川3石5火4水4土3木4林8森12本5休6体7女3子3好6力2男7王4玉5国8門8間12耳6聞14言7五4語14行6見7学8校10車7雨8電13話13食9飲12手4足7生5先6時10花7';
export const STROKES = Object.fromEntries([...COUNTS.matchAll(/(\D)(\d+)/g)].map(([, id, n]) => [id, Number(n)]));
