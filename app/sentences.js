// Uma frase curta por palavra: palavra|frase|tradução.
// 漢字{かな} marca a leitura. Os espaços separam as palavras para o romaji e não aparecem na tela.
const DATA = `
一つ|りんご を 一{ひと}つ ください。|Uma maçã, por favor.
一月|一月{いちがつ} は さむい です。|Janeiro é frio.
二つ|いす が 二{ふた}つ あります。|Há duas cadeiras.
二月|二月{にがつ} に 日本{にほん} へ 行{い}きます。|Vou ao Japão em fevereiro.
三つ|たまご を 三{みっ}つ ください。|Três ovos, por favor.
三月|三月{さんがつ} は あたたかい です。|Março é quente e agradável.
上|本{ほん} は つくえ の 上{うえ} です。|O livro está em cima da mesa.
上手|日本語{にほんご} が 上手{じょうず} です ね。|Você fala bem japonês, hein?
下|犬{いぬ} は 木{き} の 下{した} です。|O cachorro está embaixo da árvore.
下手|わたし は うた が 下手{へた} です。|Eu canto mal.
口|口{くち} を あけて ください。|Abra a boca, por favor.
入口|入口{いりぐち} は どこ です か。|Onde é a entrada?
出口|出口{でぐち} は あそこ です。|A saída é ali.
日|今日{きょう} は いい 日{ひ} です。|Hoje é um dia bom.
日曜日|日曜日{にちようび} に 休{やす}みます。|Descanso no domingo.
日本|日本{にほん} が 好{す}き です。|Gosto do Japão.
月|月{つき} が きれい です。|A lua está bonita.
月曜日|月曜日{げつようび} に 学校{がっこう} へ 行{い}きます。|Na segunda-feira vou à escola.
目|目{め} が いたい です。|Meu olho está doendo.
目的|この たび の 目的{もくてき} は 何{なん} です か。|Qual é o objetivo desta viagem?
田んぼ|田{た}んぼ に 水{みず} が あります。|Há água no arrozal.
水田|日本{にほん} に 水田{すいでん} が たくさん あります。|Há muitos arrozais alagados no Japão.
十|一{いち} から 十{じゅう} まで 言{い}います。|Vou dizer de um a dez.
十日|五月{ごがつ} 十日{とおか} に 行{い}きます。|Vou no dia dez de maio.
古い|この 本{ほん} は 古{ふる}い です。|Este livro é velho.
中古|中古{ちゅうこ} の 車{くるま} を かいました。|Comprei um carro usado.
明るい|この へや は 明{あか}るい です。|Este quarto é claro.
明日|明日{あした} は 雨{あめ} です。|Amanhã vai chover.
人|あの 人{ひと} は だれ です か。|Quem é aquela pessoa?
日本人|先生{せんせい} は 日本人{にほんじん} です。|O professor é japonês.
三人|子{こ}ども が 三人{さんにん} います。|Tenho três filhos.
大きい|この 木{き} は 大{おお}きい です。|Esta árvore é grande.
大学|大学{だいがく} で 日本語{にほんご} を 学{まな}びます。|Aprendo japonês na universidade.
小さい|小{ちい}さい 花{はな} が あります。|Há uma flor pequena.
小学生|この 子{こ} は 小学生{しょうがくせい} です。|Esta criança está no primário.
中|かばん の 中{なか} に 本{ほん} が あります。|Há um livro dentro da bolsa.
中国|中国{ちゅうごく} は 大{おお}きい 国{くに} です。|A China é um país grande.
山|山{やま} が 見{み}えます。|Dá para ver a montanha.
火山|この 山{やま} は 火山{かざん} です。|Esta montanha é um vulcão.
富士山|富士山{ふじさん} は とても 高{たか}い です。|O Monte Fuji é muito alto.
川|川{かわ} の 水{みず} は つめたい です。|A água do rio é fria.
小川|森{もり} に 小川{おがわ} が あります。|Há um riacho na floresta.
石|川{かわ} に 石{いし} が たくさん あります。|Há muitas pedras no rio.
宝石|この 宝石{ほうせき} は きれい です。|Esta pedra preciosa é bonita.
火|火{ひ} は あぶない です。|O fogo é perigoso.
火曜日|火曜日{かようび} に 先生{せんせい} と 話{はな}します。|Na terça-feira falo com o professor.
水|水{みず} を 飲{の}みます。|Bebo água.
水曜日|水曜日{すいようび} は 雨{あめ} でした。|Quarta-feira choveu.
お水|お水{みず} を ください。|Água, por favor.
土|花{はな} の 土{つち} を かいました。|Comprei terra para as flores.
土曜日|土曜日{どようび} に 山{やま} へ 行{い}きます。|No sábado vou à montanha.
木|大{おお}きい 木{き} が 好{す}き です。|Gosto de árvores grandes.
木曜日|木曜日{もくようび} は 休{やす}み です。|Quinta-feira é folga.
林|林{はやし} の 中{なか} は しずか です。|Dentro do bosque é silencioso.
山林|この 山林{さんりん} は とても 古{ふる}い です。|Estas matas da montanha são muito antigas.
森|森{もり} に とり が います。|Há pássaros na floresta.
森林|森林{しんりん} は 大切{たいせつ} です。|As florestas são importantes.
本|本{ほん} を 読{よ}みます。|Leio um livro.
日本語|日本語{にほんご} を 話{はな}します。|Falo japonês.
休む|うち で 休{やす}みます。|Descanso em casa.
休日|休日{きゅうじつ} に 本{ほん} を 読{よ}みます。|Leio livros nos dias de folga.
体|水{みず} は 体{からだ} に いい です。|Água faz bem para o corpo.
体力|体力{たいりょく} が あります ね。|Você tem bastante resistência, hein?
女の人|あの 女{おんな} の 人{ひと} は 先生{せんせい} です。|Aquela mulher é professora.
女性|女性{じょせい} が 三人{さんにん} います。|Há três mulheres.
子ども|子{こ}ども が 水{みず} を 飲{の}みます。|A criança bebe água.
女子|女子{じょし} は 五人{ごにん} です。|São cinco meninas.
好き|花{はな} が 好{す}き です。|Gosto de flores.
大好き|日本語{にほんご} が 大好{だいす}き です。|Adoro japonês.
力|あの 人{ひと} は 力{ちから} が あります。|Aquela pessoa tem força.
協力|協力{きょうりょく} して ください。|Colabore, por favor.
男の人|男{おとこ} の 人{ひと} が 車{くるま} に います。|Há um homem no carro.
男性|男性{だんせい} は 二人{ふたり} です。|São dois homens.
王|王{おう} は 国{くに} を まもります。|O rei protege o país.
王子|王子{おうじ} は 花{はな} が 好{す}き です。|O príncipe gosta de flores.
玉|赤{あか}い 玉{たま} が あります。|Há uma bola vermelha.
目玉|魚{さかな} の 目玉{めだま} は 大{おお}きい です。|O olho do peixe é grande.
国|どこ の 国{くに} の 人{ひと} です か。|De que país você é?
外国|外国{がいこく} へ 行{い}きます。|Vou para o exterior.
門|学校{がっこう} の 門{もん} は 大{おお}きい です。|O portão da escola é grande.
専門|専門{せんもん} は 日本語{にほんご} です。|Minha especialidade é japonês.
間|木{き} と 木{き} の 間{あいだ} に 花{はな} が あります。|Há flores entre as árvores.
時間|時間{じかん} が ありません。|Não tenho tempo.
耳|うさぎ の 耳{みみ} は ながい です。|As orelhas do coelho são compridas.
耳鼻科|明日{あした}、 耳鼻科{じびか} へ 行{い}きます。|Amanhã vou ao otorrino.
聞く|先生{せんせい} の 話{はなし} を 聞{き}きます。|Ouço o que o professor diz.
新聞|うち で 新聞{しんぶん} を 読{よ}みます。|Leio o jornal em casa.
言う|もう 一度{いちど} 言{い}って ください。|Diga mais uma vez, por favor.
言葉|この 言葉{ことば} が 好{す}き です。|Gosto desta palavra.
五つ|石{いし} が 五{いつ}つ あります。|Há cinco pedras.
五月|五月{ごがつ} に 花{はな} が さきます。|As flores se abrem em maio.
英語|英語{えいご} も 話{はな}します。|Também falo inglês.
行く|学校{がっこう} へ 行{い}きます。|Vou à escola.
銀行|銀行{ぎんこう} は どこ です か。|Onde fica o banco?
見る|山{やま} を 見{み}ます。|Olho a montanha.
意見|先生{せんせい} の 意見{いけん} を 聞{き}きます。|Ouço a opinião do professor.
学ぶ|日本{にほん} で 日本語{にほんご} を 学{まな}びます。|Aprendo japonês no Japão.
学校|学校{がっこう} は 山{やま} の 上{うえ} です。|A escola fica no alto da montanha.
高校|高校{こうこう} の 先生{せんせい} です。|Sou professor do ensino médio.
車|車{くるま} で 行{い}きます。|Vou de carro.
電車|電車{でんしゃ} で 学校{がっこう} へ 行{い}きます。|Vou de trem para a escola.
雨|今日{きょう} は 雨{あめ} です。|Hoje está chovendo.
大雨|きのう は 大雨{おおあめ} でした。|Ontem choveu forte.
電話|電話{でんわ} で 話{はな}します。|Falo por telefone.
電気|電気{でんき} を けして ください。|Apague a luz, por favor.
話す|先生{せんせい} と 日本語{にほんご} で 話{はな}します。|Converso com o professor em japonês.
会話|日本語{にほんご} の 会話{かいわ} が 好{す}き です。|Gosto de conversação em japonês.
食べる|魚{さかな} を 食{た}べます。|Como peixe.
食堂|大学{だいがく} の 食堂{しょくどう} で 食{た}べます。|Como no refeitório da universidade.
飲む|おちゃ を 飲{の}みます。|Bebo chá.
飲み物|飲{の}み物{もの} は 水{みず} です。|A bebida é água.
手|手{て} を あらいます。|Lavo as mãos.
手紙|手紙{てがみ} を 書{か}きます。|Escrevo uma carta.
足|足{あし} が いたい です。|Meu pé está doendo.
足りる|水{みず} は 足{た}ります か。|A água é suficiente?
生きる|魚{さかな} は 水{みず} の 中{なか} で 生{い}きます。|Os peixes vivem na água.
学生|わたし は 学生{がくせい} です。|Sou estudante.
先|お先{さき} に どうぞ。|Pode ir na frente.
先生|先生{せんせい} は やさしい です。|O professor é gentil.
時|子{こ}ども の 時{とき}、 日本{にほん} に いました。|Quando criança, eu morava no Japão.
時計|古{ふる}い 時計{とけい} が あります。|Há um relógio antigo.
花|花{はな} を 見{み}ます。|Olho as flores.
花火|川{かわ} で 花火{はなび} を 見{み}ました。|Vi fogos de artifício no rio.
四つ|りんご を 四{よっ}つ ください。|Quatro maçãs, por favor.
四月|学校{がっこう} は 四月{しがつ} から です。|As aulas começam em abril.
八つ|いす が 八{やっ}つ あります。|Há oito cadeiras.
八月|八月{はちがつ} は あつい です。|Agosto é quente.
六つ|たまご が 六{むっ}つ あります。|Há seis ovos.
六月|六月{ろくがつ} は 雨{あめ} が 多{おお}い です。|Em junho chove muito.
七つ|石{いし} が 七{なな}つ あります。|Há sete pedras.
七月|七月{しちがつ} に 日本{にほん} へ 行{い}きます。|Vou ao Japão em julho.
九つ|玉{たま} が 九{ここの}つ あります。|Há nove bolas.
九月|九月{くがつ} に 学校{がっこう} へ 行{い}きます。|Em setembro vou à escola.
白い|白{しろ}い 花{はな} が 好{す}き です。|Gosto de flores brancas.
面白い|この 本{ほん} は 面白{おもしろ}い です。|Este livro é interessante.
百|一{いち} から 百{ひゃく} まで 言{い}います。|Vou dizer de um a cem.
三百|この 水{みず} は 三百{さんびゃく} 円{えん} です。|Esta água custa trezentos ienes.
千|この 本{ほん} は 千{せん} 円{えん} です。|Este livro custa mil ienes.
三千|この 花{はな} は 三千{さんぜん} 円{えん} です。|Esta flor custa três mil ienes.
円|これ は 百{ひゃく} 円{えん} です。|Isto custa cem ienes.
千円|千円{せんえん} あります か。|Você tem mil ienes?
一万|これ は 一万{いちまん} 円{えん} です。|Isto custa dez mil ienes.
万年筆|万年筆{まんねんひつ} で 書{か}きます。|Escrevo com caneta-tinteiro.
お金|お金{かね} が ありません。|Não tenho dinheiro.
金曜日|金曜日{きんようび} に 友{とも}だち に 会{あ}います。|Na sexta-feira encontro um amigo.
今年|今年{ことし}、 日本{にほん} へ 行{い}きます。|Vou ao Japão este ano.
来年|来年{らいねん}、 大学{だいがく} に 入{はい}ります。|Entro na universidade no ano que vem.
分かる|日本語{にほんご} が 分{わ}かります。|Entendo japonês.
自分|自分{じぶん} で 書{か}きました。|Eu mesmo escrevi.
半分|半分{はんぶん} 食{た}べました。|Comi a metade.
半年|半年{はんとし}、 日本{にほん} に いました。|Fiquei seis meses no Japão.
今|今{いま} 何時{なんじ} です か。|Que horas são agora?
今日|今日{きょう} は 休{やす}み です。|Hoje é folga.
前|門{もん} の 前{まえ} に 車{くるま} が あります。|Há um carro em frente ao portão.
名前|お名前{なまえ} は 何{なん} です か。|Qual é o seu nome?
後ろ|車{くるま} は 学校{がっこう} の 後{うし}ろ です。|O carro está atrás da escola.
午後|午後{ごご} は 雨{あめ} です。|À tarde vai chover.
午前|午前{ごぜん} は 学校{がっこう} に います。|De manhã estou na escola.
正午|正午{しょうご} に 食{た}べます。|Como ao meio-dia em ponto.
左|左{ひだり} に 行{い}って ください。|Vá para a esquerda, por favor.
左手|左手{ひだりて} で 書{か}きます。|Escrevo com a mão esquerda.
右|駅{えき} は 右{みぎ} です。|A estação fica à direita.
右手|右手{みぎて} で 食{た}べます。|Como com a mão direita.
外|外{そと} は さむい です。|Está frio lá fora.
外国人|わたし は 外国人{がいこくじん} です。|Sou estrangeiro.
東|東{ひがし} の 空{そら} が 明{あか}るい です。|O céu a leste está claro.
東京|東京{とうきょう} は 大{おお}きい です。|Tóquio é grande.
西|西{にし} の 空{そら} が 赤{あか}い です。|O céu a oeste está vermelho.
関西|関西{かんさい} へ 行{い}きます。|Vou para a região de Kansai.
南|南{みなみ} の 国{くに} は あたたかい です。|Os países do sul são quentes.
南米|南米{なんべい} は 大{おお}きい です。|A América do Sul é grande.
北|北{きた} の 山{やま} は 高{たか}い です。|As montanhas do norte são altas.
北海道|北海道{ほっかいどう} は さむい です。|Hokkaido é fria.
父|父{ちち} は 本{ほん} を 読{よ}みます。|Meu pai lê livros.
お父さん|お父{とう}さん は 外{そと} に います。|O pai está lá fora.
母|母{はは} は 花{はな} が 好{す}き です。|Minha mãe gosta de flores.
お母さん|お母{かあ}さん と 話{はな}します。|Converso com a mamãe.
友だち|友{とも}だち と 話{はな}します。|Converso com um amigo.
友人|友人{ゆうじん} に 手紙{てがみ} を 書{か}きます。|Escrevo uma carta a um amigo.
天気|今日{きょう} は 天気{てんき} が いい です。|Hoje o tempo está bom.
天国|ここ は 天国{てんごく} です。|Isto aqui é o paraíso.
元気|子{こ}ども は 元気{げんき} です。|A criança está bem animada.
気分|今日{きょう} は 気分{きぶん} が いい です。|Hoje estou me sentindo bem.
書く|名前{なまえ} を 書{か}いて ください。|Escreva o nome, por favor.
辞書|辞書{じしょ} を 買{か}いました。|Comprei um dicionário.
読む|毎日{まいにち}、 本{ほん} を 読{よ}みます。|Leio livros todos os dias.
読書|読書{どくしょ} が 好{す}き です。|Gosto de leitura.
来る|友{とも}だち は 来{く}る と 言{い}いました。|Meu amigo disse que vem.
来月|来月{らいげつ}、 東京{とうきょう} へ 行{い}きます。|No mês que vem vou a Tóquio.
出る|学校{がっこう} を 出{で}ます。|Saio da escola.
出す|手紙{てがみ} を 出{だ}します。|Envio uma carta.
入る|店{みせ} に 入{はい}ります。|Entro na loja.
入れる|水{みず} を 入{い}れて ください。|Ponha água, por favor.
立つ|子{こ}ども が 立{た}ちました。|A criança ficou em pé.
目立つ|赤{あか}い 花{はな} は 目立{めだ}ちます。|Flores vermelhas chamam atenção.
高い|この 山{やま} は 高{たか}い です。|Esta montanha é alta.
最高|今日{きょう} の 天気{てんき} は 最高{さいこう} です。|O tempo hoje está ótimo.
安い|この 本{ほん} は 安{やす}い です。|Este livro é barato.
安心|安心{あんしん} して ください。|Fique tranquilo.
新しい|新{あたら}しい 車{くるま} を 買{か}いました。|Comprei um carro novo.
新年|新年{しんねん} は 休{やす}み です。|O ano-novo é feriado.
長い|この 川{かわ} は 長{なが}い です。|Este rio é longo.
社長|父{ちち} は 社長{しゃちょう} です。|Meu pai é presidente da empresa.
多い|東京{とうきょう} は 人{ひと} が 多{おお}い です。|Em Tóquio há muita gente.
多分|明日{あした} は 多分{たぶん} 雨{あめ} です。|Amanhã provavelmente vai chover.
少し|水{みず} を 少{すこ}し 飲{の}みます。|Bebo um pouco de água.
少ない|ここ は 車{くるま} が 少{すく}ない です。|Aqui há poucos carros.
有名|この 店{みせ} は 有名{ゆうめい} です。|Esta loja é famosa.
名人|父{ちち} は 花火{はなび} の 名人{めいじん} です。|Meu pai é mestre em fogos de artifício.
何|何{なに} を 食{た}べます か。|O que você vai comer?
何時|何時{なんじ} に 行{い}きます か。|A que horas você vai?
駅|駅{えき} は どこ です か。|Onde fica a estação?
駅前|駅前{えきまえ} に 店{みせ} が あります。|Há uma loja em frente à estação.
道|この 道{みち} は 長{なが}い です。|Este caminho é longo.
水道|水道{すいどう} の 水{みず} を 飲{の}みます。|Bebo água da torneira.
店|この 店{みせ} は 安{やす}い です。|Esta loja é barata.
店員|店員{てんいん} に 聞{き}きます。|Pergunto ao vendedor.
会社|会社{かいしゃ} へ 行{い}きます。|Vou para a empresa.
社会|社会{しゃかい} の 先生{せんせい} です。|É professor de estudos sociais.
会う|駅{えき} で 友{とも}だち に 会{あ}います。|Encontro um amigo na estação.
大会|学校{がっこう} で 大会{たいかい} が あります。|Há um torneio na escola.
魚|川{かわ} に 魚{さかな} が います。|Há peixes no rio.
金魚|赤{あか}い 金魚{きんぎょ} が 好{す}き です。|Gosto de peixinhos dourados vermelhos.
空|空{そら} が きれい です。|O céu está bonito.
空港|空港{くうこう} は どこ です か。|Onde fica o aeroporto?
買う|花{はな} を 買{か}います。|Compro flores.
買い物|母{はは} と 買{か}い物{もの} に 行{い}きます。|Vou às compras com minha mãe.
毎日|毎日{まいにち}、 日本語{にほんご} を 学{まな}びます。|Aprendo japonês todos os dias.
毎年|毎年{まいとし}、 山{やま} へ 行{い}きます。|Vou à montanha todos os anos.
先週|先週{せんしゅう}、 友{とも}だち に 会{あ}いました。|Encontrei um amigo na semana passada.
週末|週末{しゅうまつ} は うち に います。|Fico em casa no fim de semana.
犬|犬{いぬ} が 好{す}き です。|Gosto de cachorros.
子犬|子犬{こいぬ} は 小{ちい}さい です。|O filhote é pequeno.
赤い|赤{あか}い 花{はな} を 買{か}いました。|Comprei uma flor vermelha.
赤ちゃん|赤{あか}ちゃん の 手{て} は 小{ちい}さい です。|A mão do bebê é pequena.
青い|空{そら} が 青{あお}い です。|O céu está azul.
青空|青空{あおぞら} が きれい です。|O céu azul está bonito.
朝|朝{あさ}、 水{みず} を 飲{の}みます。|De manhã bebo água.
毎朝|毎朝{まいあさ}、 新聞{しんぶん} を 読{よ}みます。|Leio o jornal todas as manhãs.
昼|昼{ひる} は あつい です。|No meio do dia faz calor.
昼休み|昼休{ひるやす}み に 話{はな}します。|Conversamos no intervalo do almoço.
夜|夜{よる} は しずか です。|A noite é silenciosa.
今夜|今夜{こんや}、 花火{はなび} を 見{み}ます。|Esta noite vou ver fogos de artifício.
`;

function parse(text) {
  const pieces = [];
  let rest = text.replaceAll(' ', '');
  while (rest) {
    const [all, kanji, kana, plain] = rest.match(/^(?:([一-龠々]+)\{([ぁ-ゖ]+)\}|([^一-龠々{}]+))/);
    pieces.push(plain ? { text: plain } : { text: kanji, kana });
    rest = rest.slice(all.length);
  }
  return pieces;
}

/** Frase de cada palavra. pieces: partes em kanji com a leitura; spaced: só em kana, com espaços. */
export const SENTENCES = Object.fromEntries(DATA.trim().split('\n').map((line) => {
  const [word, text, meaning] = line.split('|');
  return [word, { pieces: parse(text), spaced: text.replace(/[一-龠々]+\{([ぁ-ゖ]+)\}/g, '$1'), meaning }];
}));

/** A leitura some quando todos os kanjis daquele pedaço já foram estudados. */
export function needsReading(piece, progress) {
  return Boolean(piece.kana) && [...piece.text].some((c) => !progress[c]);
}
