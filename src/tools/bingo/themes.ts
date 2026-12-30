// Topics for theme bingo. A topic only changes what the 75 numbers are called: the draw, the cards, the checking and the
// live server all keep working with 1 to 75. Pure data and functions.
import type { Locale } from '../../i18n/locales';
import { LETTERED_MAX } from './logic';

/** One letter each, because the letter also ends the code a guest types. Only letters that a code may contain. */
export type ThemeId = 'A' | 'F' | 'C' | 'W' | 'S' | 'N' | 'J' | 'E';
export interface Item {
  /** Empty for topics without pictures. */
  emoji: string;
  text: string;
}

const COLUMN: Record<Locale, number> = { 'zh-TW': 0, en: 1, ja: 2, es: 3 };
const rows = (text: string): string[][] =>
  text
    .trim()
    .split('\n')
    .map((line) => line.split('|').map((part) => part.trim()));
const titles = (text: string): string[] => rows(text).flat();

/* emoji | zh-TW | en | ja | es */
const ANIMALS = rows(`
🐶|狗|dog|イヌ|perro
🐱|貓|cat|ネコ|gato
🐭|老鼠|mouse|ネズミ|ratón
🐹|倉鼠|hamster|ハムスター|hámster
🐰|兔子|rabbit|ウサギ|conejo
🦊|狐狸|fox|キツネ|zorro
🐻|熊|bear|クマ|oso
🐼|貓熊|panda|パンダ|panda
🐨|無尾熊|koala|コアラ|koala
🐯|老虎|tiger|トラ|tigre
🦁|獅子|lion|ライオン|león
🐮|牛|cow|ウシ|vaca
🐷|豬|pig|ブタ|cerdo
🐸|青蛙|frog|カエル|rana
🐵|猴子|monkey|サル|mono
🐔|雞|chicken|ニワトリ|gallina
🐧|企鵝|penguin|ペンギン|pingüino
🦆|鴨子|duck|アヒル|pato
🦅|老鷹|eagle|ワシ|águila
🦉|貓頭鷹|owl|フクロウ|búho
🦇|蝙蝠|bat|コウモリ|murciélago
🐺|狼|wolf|オオカミ|lobo
🐗|野豬|boar|イノシシ|jabalí
🐴|馬|horse|ウマ|caballo
🦄|獨角獸|unicorn|ユニコーン|unicornio
🐝|蜜蜂|bee|ハチ|abeja
🦋|蝴蝶|butterfly|チョウ|mariposa
🐌|蝸牛|snail|カタツムリ|caracol
🐞|瓢蟲|ladybug|テントウムシ|mariquita
🐜|螞蟻|ant|アリ|hormiga
🕷️|蜘蛛|spider|クモ|araña
🦂|蠍子|scorpion|サソリ|escorpión
🐢|烏龜|turtle|カメ|tortuga
🐍|蛇|snake|ヘビ|serpiente
🦎|蜥蜴|lizard|トカゲ|lagartija
🐙|章魚|octopus|タコ|pulpo
🦑|魷魚|squid|イカ|calamar
🦐|蝦子|shrimp|エビ|camarón
🦀|螃蟹|crab|カニ|cangrejo
🐡|河豚|pufferfish|フグ|pez globo
🐟|魚|fish|サカナ|pez
🐬|海豚|dolphin|イルカ|delfín
🐳|鯨魚|whale|クジラ|ballena
🦈|鯊魚|shark|サメ|tiburón
🦭|海豹|seal|アザラシ|foca
🐊|鱷魚|crocodile|ワニ|cocodrilo
🐆|花豹|leopard|ヒョウ|leopardo
🦓|斑馬|zebra|シマウマ|cebra
🦍|大猩猩|gorilla|ゴリラ|gorila
🐘|大象|elephant|ゾウ|elefante
🦛|河馬|hippo|カバ|hipopótamo
🦏|犀牛|rhino|サイ|rinoceronte
🐪|駱駝|camel|ラクダ|camello
🦒|長頸鹿|giraffe|キリン|jirafa
🦘|袋鼠|kangaroo|カンガルー|canguro
🐑|綿羊|sheep|ヒツジ|oveja
🐐|山羊|goat|ヤギ|cabra
🦙|羊駝|llama|ラマ|llama
🦌|鹿|deer|シカ|ciervo
🦃|火雞|turkey|七面鳥|pavo
🦚|孔雀|peacock|クジャク|pavo real
🦜|鸚鵡|parrot|オウム|loro
🦢|天鵝|swan|白鳥|cisne
🦩|紅鶴|flamingo|フラミンゴ|flamenco
🕊️|鴿子|dove|ハト|paloma
🦝|浣熊|raccoon|アライグマ|mapache
🦨|臭鼬|skunk|スカンク|zorrillo
🦫|海狸|beaver|ビーバー|castor
🦦|水獺|otter|カワウソ|nutria
🦥|樹懶|sloth|ナマケモノ|perezoso
🐿️|松鼠|squirrel|リス|ardilla
🦔|刺蝟|hedgehog|ハリネズミ|erizo
🦖|恐龍|dinosaur|恐竜|dinosaurio
🐉|龍|dragon|ドラゴン|dragón
🦟|蚊子|mosquito|蚊|mosquito
`);

const FOOD = rows(`
🍎|蘋果|apple|リンゴ|manzana
🍌|香蕉|banana|バナナ|plátano
🍇|葡萄|grapes|ブドウ|uvas
🍉|西瓜|watermelon|スイカ|sandía
🍓|草莓|strawberry|イチゴ|fresa
🍊|橘子|orange|ミカン|naranja
🍋|檸檬|lemon|レモン|limón
🍍|鳳梨|pineapple|パイナップル|piña
🥭|芒果|mango|マンゴー|mango
🍑|桃子|peach|モモ|durazno
🍒|櫻桃|cherry|サクランボ|cereza
🥝|奇異果|kiwi|キウイ|kiwi
🍐|梨子|pear|ナシ|pera
🥥|椰子|coconut|ココナッツ|coco
🥑|酪梨|avocado|アボカド|aguacate
🍅|番茄|tomato|トマト|tomate
🥕|紅蘿蔔|carrot|ニンジン|zanahoria
🌽|玉米|corn|トウモロコシ|elote
🥔|馬鈴薯|potato|ジャガイモ|papa
🍠|地瓜|sweet potato|サツマイモ|camote
🍆|茄子|eggplant|ナス|berenjena
🥒|小黃瓜|cucumber|キュウリ|pepino
🥦|花椰菜|broccoli|ブロッコリー|brócoli
🍄|香菇|mushroom|キノコ|hongo
🧄|大蒜|garlic|ニンニク|ajo
🧅|洋蔥|onion|タマネギ|cebolla
🌶️|辣椒|chili|トウガラシ|chile
🥜|花生|peanuts|ピーナッツ|cacahuate
🍞|吐司|bread|食パン|pan
🥐|可頌|croissant|クロワッサン|croissant
🥖|法國麵包|baguette|フランスパン|baguette
🧀|起司|cheese|チーズ|queso
🥚|雞蛋|egg|たまご|huevo
🥓|培根|bacon|ベーコン|tocino
🥞|鬆餅|pancakes|パンケーキ|hot cakes
🧇|格子鬆餅|waffle|ワッフル|waffle
🍔|漢堡|burger|ハンバーガー|hamburguesa
🍟|薯條|fries|フライドポテト|papas fritas
🍕|披薩|pizza|ピザ|pizza
🌭|熱狗|hot dog|ホットドッグ|hot dog
🥪|三明治|sandwich|サンドイッチ|sándwich
🌮|塔可|taco|タコス|taco
🌯|捲餅|burrito|ブリトー|burrito
🥗|沙拉|salad|サラダ|ensalada
🍝|義大利麵|spaghetti|パスタ|espagueti
🍜|拉麵|ramen|ラーメン|ramen
🍲|火鍋|hot pot|鍋|guiso
🍛|咖哩飯|curry|カレー|curry
🍣|壽司|sushi|寿司|sushi
🍤|炸蝦|fried shrimp|エビフライ|camarón frito
🍙|飯糰|rice ball|おにぎり|onigiri
🍚|白飯|rice|ごはん|arroz
🥟|水餃|dumpling|餃子|empanada
🍗|雞腿|drumstick|フライドチキン|pollo
🥩|牛排|steak|ステーキ|bistec
🍰|蛋糕|cake|ケーキ|pastel
🧁|杯子蛋糕|cupcake|カップケーキ|cupcake
🍩|甜甜圈|donut|ドーナツ|dona
🍪|餅乾|cookie|クッキー|galleta
🍫|巧克力|chocolate|チョコ|chocolate
🍬|糖果|candy|アメ|caramelo
🍭|棒棒糖|lollipop|棒キャンディ|paleta
🍮|布丁|pudding|プリン|flan
🍦|霜淇淋|ice cream|ソフトクリーム|helado
🍧|剉冰|shaved ice|かき氷|raspado
🍿|爆米花|popcorn|ポップコーン|palomitas
🍯|蜂蜜|honey|ハチミツ|miel
🥛|牛奶|milk|牛乳|leche
☕|咖啡|coffee|コーヒー|café
🍵|熱茶|tea|お茶|té
🧋|珍珠奶茶|bubble tea|タピオカ|bubble tea
🧃|果汁|juice|ジュース|jugo
🥤|汽水|soda|ソーダ|refresco
🍱|便當|bento|弁当|bento
🍈|哈密瓜|melon|メロン|melón
`);

/* No flags: Windows shows them as two letters. zh-TW | en | ja | es */
const COUNTRIES = rows(`
台灣|Taiwan|台湾|Taiwán
日本|Japan|日本|Japón
韓國|South Korea|韓国|Corea del Sur
中國|China|中国|China
泰國|Thailand|タイ|Tailandia
越南|Vietnam|ベトナム|Vietnam
新加坡|Singapore|シンガポール|Singapur
馬來西亞|Malaysia|マレーシア|Malasia
印尼|Indonesia|インドネシア|Indonesia
菲律賓|Philippines|フィリピン|Filipinas
印度|India|インド|India
尼泊爾|Nepal|ネパール|Nepal
蒙古|Mongolia|モンゴル|Mongolia
土耳其|Turkey|トルコ|Turquía
約旦|Jordan|ヨルダン|Jordania
埃及|Egypt|エジプト|Egipto
摩洛哥|Morocco|モロッコ|Marruecos
南非|South Africa|南アフリカ|Sudáfrica
肯亞|Kenya|ケニア|Kenia
衣索比亞|Ethiopia|エチオピア|Etiopía
馬達加斯加|Madagascar|マダガスカル|Madagascar
坦尚尼亞|Tanzania|タンザニア|Tanzania
奈及利亞|Nigeria|ナイジェリア|Nigeria
英國|UK|イギリス|Reino Unido
法國|France|フランス|Francia
德國|Germany|ドイツ|Alemania
義大利|Italy|イタリア|Italia
西班牙|Spain|スペイン|España
葡萄牙|Portugal|ポルトガル|Portugal
荷蘭|Netherlands|オランダ|Países Bajos
比利時|Belgium|ベルギー|Bélgica
瑞士|Switzerland|スイス|Suiza
奧地利|Austria|オーストリア|Austria
希臘|Greece|ギリシャ|Grecia
瑞典|Sweden|スウェーデン|Suecia
挪威|Norway|ノルウェー|Noruega
芬蘭|Finland|フィンランド|Finlandia
丹麥|Denmark|デンマーク|Dinamarca
冰島|Iceland|アイスランド|Islandia
愛爾蘭|Ireland|アイルランド|Irlanda
波蘭|Poland|ポーランド|Polonia
捷克|Czechia|チェコ|Chequia
匈牙利|Hungary|ハンガリー|Hungría
羅馬尼亞|Romania|ルーマニア|Rumania
保加利亞|Bulgaria|ブルガリア|Bulgaria
克羅埃西亞|Croatia|クロアチア|Croacia
烏克蘭|Ukraine|ウクライナ|Ucrania
俄羅斯|Russia|ロシア|Rusia
摩納哥|Monaco|モナコ|Mónaco
梵蒂岡|Vatican|バチカン|Vaticano
馬爾他|Malta|マルタ|Malta
美國|USA|アメリカ|EE. UU.
加拿大|Canada|カナダ|Canadá
墨西哥|Mexico|メキシコ|México
古巴|Cuba|キューバ|Cuba
牙買加|Jamaica|ジャマイカ|Jamaica
巴拿馬|Panama|パナマ|Panamá
哥斯大黎加|Costa Rica|コスタリカ|Costa Rica
巴西|Brazil|ブラジル|Brasil
阿根廷|Argentina|アルゼンチン|Argentina
智利|Chile|チリ|Chile
秘魯|Peru|ペルー|Perú
哥倫比亞|Colombia|コロンビア|Colombia
厄瓜多|Ecuador|エクアドル|Ecuador
玻利維亞|Bolivia|ボリビア|Bolivia
澳洲|Australia|オーストラリア|Australia
紐西蘭|New Zealand|ニュージーランド|Nueva Zelanda
斐濟|Fiji|フィジー|Fiyi
帛琉|Palau|パラオ|Palaos
馬爾地夫|Maldives|モルディブ|Maldivas
斯里蘭卡|Sri Lanka|スリランカ|Sri Lanka
柬埔寨|Cambodia|カンボジア|Camboya
寮國|Laos|ラオス|Laos
緬甸|Myanmar|ミャンマー|Myanmar
不丹|Bhutan|ブータン|Bután
`);

/** English vocabulary for learners: the same words in every language, read aloud in English. */
const WORDS = rows(`
📖|book
✏️|pencil
🖊️|pen
✂️|scissors
🎒|backpack
🏫|school
🏠|house
🚪|door
🛏️|bed
🛋️|sofa
🚽|toilet
🛁|bathtub
🔑|key
🔒|lock
🕯️|candle
⏰|clock
⌚|watch
📱|phone
💻|laptop
📷|camera
🎁|gift
🎈|balloon
🎾|tennis
⚾|baseball
🚗|car
🚌|bus
🚕|taxi
🚲|bicycle
🚂|train
✈️|airplane
🚀|rocket
⛵|sailboat
🚑|ambulance
☀️|sun
🌙|moon
⭐|star
☁️|cloud
🌈|rainbow
⛄|snowman
⚡|lightning
🔥|fire
🌊|wave
⛰️|mountain
🌳|tree
🌹|rose
🌻|sunflower
🍃|leaf
🌵|cactus
👗|dress
👟|shoes
🧦|socks
🎩|hat
🧤|gloves
👓|glasses
💍|ring
👑|crown
☂️|umbrella
🎸|guitar
🎹|piano
🥁|drum
🎻|violin
🎺|trumpet
👁️|eye
👂|ear
👃|nose
✋|hand
🦶|foot
🦷|tooth
❤️|heart
🤖|robot
👻|ghost
🥄|spoon
🔨|hammer
🔔|bell
📦|box
`);

/* Song titles only. Each list belongs to one language and stays the same whatever language the page is in. */
const SONGS_ZH = titles(`
晴天|七里香|稻香|告白氣球|青花瓷|簡單愛|龍捲風|聽媽媽的話|夜曲|安靜
小幸運|後來|勇氣|寧夏|分手快樂|情歌|暖暖|可惜不是你|隱形的翅膀|倒帶
日不落|看我七十二變|愛你|戀愛ing|倔強|溫柔|突然好想你|知足|擁抱|乾杯
天黑黑|遇見|綠光|開始懂了|紅色高跟鞋|聽海|三天三夜|愛很簡單|普通朋友|唯一
大城小愛|江南|曹操|修煉愛情|童話|第一次|愛我別走|再見|挪威的森林|浪人情歌
朋友|花心|大海|我的未來不是夢|月亮代表我的心|甜蜜蜜|小城故事|山丘|童年|吻別
祝福|愛拚才會贏|家後|雙人枕頭|向前走|望春風|魚仔|刻在我心底的名字|如果可以|志明與春嬌
小情歌|無與倫比的美麗|浪子回頭|寂寞寂寞就好|王妃
`);
const SONGS_EN = titles(`
Dancing Queen|Mamma Mia|Waterloo|Billie Jean|Beat It|Thriller|Hey Jude|Let It Be|Yesterday|Help!
Imagine|Stand by Me|My Girl|Respect|Superstition|September|Stayin' Alive|I Will Survive|YMCA|Hotel California
Africa|Take On Me|Sweet Caroline|Piano Man|Rocket Man|Your Song|Bohemian Rhapsody|We Are the Champions|Radio Ga Ga|Don't Stop Believin'
Livin' on a Prayer|Eye of the Tiger|Footloose|Jump|Like a Prayer|Purple Rain|Kiss|Faith|Careless Whisper|Wonderwall
Creep|Zombie|No Scrubs|Wannabe|Toxic|I Want It That Way|Bye Bye Bye|Believe|Hey Ya!|Crazy in Love
Halo|Single Ladies|Umbrella|Rolling in the Deep|Hello|Someone Like You|Viva la Vida|Yellow|Fix You|Firework
Roar|Poker Face|Bad Romance|Shake It Off|Blank Space|Love Story|Happy|Uptown Funk|Shape of You|Perfect
Thinking Out Loud|Levitating|Blinding Lights|As It Was|Flowers
`);
const SONGS_JA = titles(`
上を向いて歩こう|川の流れのように|津軽海峡・冬景色|天城越え|北国の春|時の流れに身をまかせ|なごり雪|贈る言葉|いい日旅立ち|秋桜
UFO|ペッパー警部|サウスポー|渚のシンドバッド|赤いスイートピー|青い珊瑚礁|夏の扉|少年時代|夢の中へ|卒業写真
ひこうき雲|守ってあげたい|やさしさに包まれたなら|春よ、来い|いとしのエリー|真夏の果実|TSUNAMI|乾杯|とんぼ|糸
時代|地上の星|学園天国|銀河鉄道999|木綿のハンカチーフ|異邦人|リンダリンダ|それが大事|負けないで|揺れる想い
愛は勝つ|どんなときも。|チェリー|ロビンソン|空も飛べるはず|HANABI|名もなき詩|未来予想図II|ガッツだぜ!!|島唄
涙そうそう|夜空ノムコウ|世界に一つだけの花|LOVEマシーン|粉雪|ハナミズキ|小さな恋のうた|さくらんぼ|キセキ|愛唄
ヘビーローテーション|恋するフォーチュンクッキー|恋|Lemon|パプリカ|マリーゴールド|紅蓮華|夜に駆ける|アイドル|Pretender
怪獣の花唄|ドライフラワー|残酷な天使のテーゼ|さんぽ|勝手にシンドバッド
`);
const SONGS_ES = titles(`
Cielito lindo|La bamba|Bésame mucho|El reloj|Las mañanitas|El rey|Volver, volver|La llorona|Amor eterno|Querida
Hasta que te conocí|El Noa Noa|Así fue|La puerta negra|La chona|Despacito|La bicicleta|Waka Waka|Ojos así|Suerte
Antología|La tortura|Vivir mi vida|Valió la pena|La vida es un carnaval|La negra tiene tumbao|Quimbara|Pedro Navaja|El cantante|Llorarás
Oye cómo va|Suavemente|La camisa negra|A Dios le pido|Colgando en tus manos|Rayando el sol|Oye mi amor|Labios compartidos|Corazón espinado|De música ligera
Persiana americana|Lamento boliviano|La flaca|Matador|Florecita rockera|Eres|Afuera|La ingrata|Chilanga banda|La incondicional
El triste|Gavilán o paloma|La copa de la vida|María|Bailando|Súbeme la radio|Danza kuduro|Gasolina|Obsesión|Propuesta indecente
Bidi bidi bom bom|Como la flor|Amor prohibido|Macarena|Mi gente|Burbujas de amor|Ojalá que llueva café|La bilirrubina|Color esperanza|Limón y sal
Andar conmigo|Caraluna|Me gustas tú|Clandestino|Tusa
`);

const SONGS = { S: SONGS_ZH, N: SONGS_EN, J: SONGS_JA, E: SONGS_ES } as const;
const SONG_OF: Record<Locale, ThemeId> = { 'zh-TW': 'S', en: 'N', ja: 'J', es: 'E' };
const VOICE: Partial<Record<ThemeId, string>> = { W: 'en-US', S: 'zh-TW', N: 'en-US', J: 'ja-JP', E: 'es-MX' };
const ICONS: Record<ThemeId, string> = { A: '🦁', F: '🍜', C: '🌏', W: '🔤', S: '🎵', N: '🎵', J: '🎵', E: '🎵' };
export const THEME_IDS = Object.keys(ICONS) as ThemeId[];

export function isTheme(value: unknown): value is ThemeId {
  return typeof value === 'string' && (THEME_IDS as string[]).includes(value);
}
export const isSongs = (id: ThemeId): boolean => id in SONGS;
export const themeIcon = (id: ThemeId): string => ICONS[id];
/** The language to read a topic aloud in, when it is not the page's own. */
export const themeVoice = (id: ThemeId): string | undefined => VOICE[id];

/** What a page offers. English words are for people learning English, so the English page leaves them out. */
export function themesFor(locale: Locale): ThemeId[] {
  return ['A', 'F', 'C', ...(locale === 'en' ? [] : (['W'] as const)), SONG_OF[locale]];
}

/** Spreads neighbours over the card: without it the first column would always hold the first 15 lines of a list. */
const place = (value: number) => ((value - 1) * 31) % LETTERED_MAX;

/** What a number from 1 to 75 stands for. */
export function themeItem(id: ThemeId, value: number, locale: Locale): Item {
  const at = place(value);
  switch (id) {
    case 'A':
    case 'F': {
      const [emoji, ...names] = (id === 'A' ? ANIMALS : FOOD)[at];
      return { emoji, text: names[COLUMN[locale]] };
    }
    case 'C':
      return { emoji: '', text: COUNTRIES[at][COLUMN[locale]] };
    case 'W':
      return { emoji: WORDS[at][0], text: WORDS[at][1] };
    default:
      return { emoji: '', text: SONGS[id][at] };
  }
}

/** Every list, for the tests. */
export const listLengths = (): Record<string, number> => ({
  animals: ANIMALS.length,
  food: FOOD.length,
  countries: COUNTRIES.length,
  words: WORDS.length,
  zh: SONGS_ZH.length,
  en: SONGS_EN.length,
  ja: SONGS_JA.length,
  es: SONGS_ES.length,
});

/* ---------- Fitting a word into a square ---------- */

const isWide = (char: string) => /[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/.test(char);
const charWidth = (char: string) => (isWide(char) ? 1 : /[ .,'!|iIjlt]/.test(char) ? 0.36 : /[mwMW]/.test(char) ? 0.92 : /[A-Z]/.test(char) ? 0.72 : 0.58);
export const textWidth = (text: string) => [...text].reduce((sum, char) => sum + charWidth(char), 0);
/** Pieces that must stay on one line: a word in Latin letters, or a single Chinese or Japanese character. */
const pieces = (text: string) => text.match(/[^\s\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]+\s*|[\u2E80-\u9FFF\uF900-\uFAFF\uFF00-\uFFEF]/g) ?? [text];

/** Lines the text takes at this size (as a share of the square's side), or Infinity when a word is wider than the line. */
function linesAt(text: string, size: number, width: number): number {
  const room = width / size;
  let lines = 1;
  let used = 0;
  for (const piece of pieces(text)) {
    const bare = textWidth(piece.trimEnd());
    if (bare > room) return Infinity;
    if (used + bare > room) {
      lines++;
      used = 0;
    }
    used += textWidth(piece);
  }
  return lines;
}

function sizeIn({ emoji, text }: Item, width: number): number {
  const height = emoji ? 0.4 : 0.8;
  for (let step = emoji ? 22 : 28; step > 10; step--) {
    const size = step / 100;
    if (linesAt(text, size, width) * size * 1.12 <= height) return size;
  }
  return 0.1;
}
/** The font size, as a share of the square's side, at which the word fits below its picture (or fills the square). */
export function fitWord(item: Item): number {
  const size = sizeIn(item, 0.86);
  // One long word may use the last bit of the square before it gets too small to read.
  return size >= 0.16 ? size : sizeIn(item, 0.95);
}

/* ---------- Browser ---------- */

/** "🦁 lion", or just the word. */
export const itemLabel = ({ emoji, text }: Item): string => (emoji ? `${emoji} ${text}` : text);

/** Puts a word, with its picture above it, into a square of a card. */
export function fillSquare(square: HTMLElement, item: Item): void {
  const part = (className: string, text: string) => Object.assign(document.createElement('span'), { className, textContent: text });
  const word = part('bg-square-word', item.text);
  word.style.setProperty('--fit', String(fitWord(item)));
  square.classList.add('is-word');
  square.replaceChildren(...(item.emoji ? [part('bg-square-emoji', item.emoji)] : []), word);
}
