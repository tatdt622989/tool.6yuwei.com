import { defineToolI18n } from '../../i18n/tool';

type Question = [string, string, string, string, string];
type Deck = { title: string; hint: string; questions: Question[] };
export interface Strings {
  choose: string; code: string; join: string; error: string; own: string; guess: string;
  back: string; next: string; finish: string; check: string; reset: string;
  ready: string; copy: string; share: string; pass: string; edit: string; note: string;
  you: string; friend: string; again: string; reply: string; send: string; invite: string;
  result: string; ratings: string[]; decks: Deck[];
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    choose: '選一組題目', code: '六位挑戰碼', join: '開始猜', error: '挑戰碼無效，請確認六位數字或請朋友重傳連結。',
    own: '選自己的答案', guess: '猜朋友會選哪個', back: '上一題', next: '下一題', finish: '建立挑戰', check: '揭曉默契', reset: '回到選題',
    ready: '換朋友猜了！', copy: '複製挑戰連結', share: '分享挑戰', pass: '把手機交給朋友', edit: '修改答案',
    note: '朋友點連結就能猜，也可以輸入挑戰碼。答案編在連結裡，知道代碼就能查看。',
    you: '你猜', friend: '朋友選', again: '下一位朋友猜', reply: '換我出這五題', send: '複製成績', invite: '你有多懂我？來猜猜這五題！',
    result: '我猜中了', ratings: ['我們重新認識一下？','至少有一題心有靈犀！','還藏著三個小秘密','有抓到我的節奏！','只差一題就全中！','你偷看我的日記？'],
    decks: [
      { title: '老朋友', hint: '那些藏不住的小習慣', questions: [
        ['我說「快到了」，通常人在哪？','已經在門口','還差一站','剛穿好鞋','正在找鑰匙'],
        ['我在群組最常做什麼？','傳梗圖','默默已讀','揪下一攤','一次回十則'],
        ['吃到飽快結束，我最後拿什麼？','麵','水果','再一盤肉','冰淇淋'],
        ['朋友臨時取消約會，我第一個念頭？','太好了，躺回去','那我找別人','我都出門了耶','你還好嗎？'],
        ['我換新手機，最怕什麼沒備份？','照片','聊天記錄','遊戲進度','密碼'],
      ] },
      { title: '下班以後', hint: '同事眼中的我，準不準？', questions: [
        ['尾牙抽到機票，我最想飛去哪？','東京','首爾','曼谷','先問能不能換現金'],
        ['下班前五分鐘，主管問「方便嗎？」我會？','先問什麼事','假裝沒看到','直接走去他座位','先截圖傳給朋友'],
        ['聚餐吃完，下一站我會選？','唱歌','散步','續攤喝一杯','回家洗澡'],
        ['突然多一天假，我怎麼用？','補眠到中午','排一日遊','整理房間','追完一整季'],
        ['交換禮物，我最想拆到什麼？','禮券','好用的小家電','吃的','只有我懂的梗'],
      ] },
      { title: '一起旅行', hint: '出發前先測旅伴默契', questions: [
        ['出國前一晚，我的行李呢？','早就打包好了','還攤在地板上','明早再說','只帶一個背包'],
        ['我最願意花錢升級哪一項？','飯店','餐廳','機位','體驗活動'],
        ['旅途中下大雨，我會？','照走原行程','找咖啡店坐著','回飯店泡澡','去逛百貨公司'],
        ['我旅行時最常拍什麼？','路上的貓','朋友的醜照','風景','每一餐'],
        ['最後一天還有零錢，我會？','買零食','留著下次用','扭蛋轉光','捐出去'],
      ] },
    ],
  },
  en: {
    choose: 'Pick five questions', code: '6-digit quiz code', join: 'Play', error: 'Invalid code. Check the six digits or ask for a fresh link.',
    own: 'Pick your answer', guess: 'Guess your friend’s answer', back: 'Back', next: 'Next', finish: 'Make my quiz', check: 'See score', reset: 'All topics',
    ready: 'Who can get all five?', copy: 'Copy quiz link', share: 'Share quiz', pass: 'Pass the phone', edit: 'Edit answers',
    note: 'Friends can open the link or enter the code. The answers are encoded in the link. Anyone with the code can see them.',
    you: 'Your guess', friend: 'Their pick', again: 'Next player', reply: 'Make my own with these questions', send: 'Copy score', invite: 'How well do you know me? Take my five-question quiz!',
    result: 'I scored', ratings: ['Let’s introduce ourselves again','At least we agree on one!','Three surprises left','You get me!','Just one off!','Did you read my diary?'],
    decks: [
      { title: 'Old friends', hint: 'Little habits that give me away', questions: [
        ['When I text “almost there”, where am I?','At the door','One stop away','Just put my shoes on','Looking for my keys'],
        ['What do I do most in the group chat?','Send memes','Read silently','Plan our next outing','Send ten replies at once'],
        ['Last trip to the buffet. What’s on my plate?','Noodles','Fruit','More meat','Ice cream'],
        ['A friend cancels last minute. My first thought?','Great, back to bed','I’ll ask someone else','I already left home!','Are you okay?'],
        ['New phone. What would I hate to lose most?','Photos','Chat history','Game progress','Passwords'],
      ] },
      { title: 'After work', hint: 'How well do my coworkers know me?', questions: [
        ['I win a flight at the office party. Where to?','Tokyo','Seoul','Bangkok','Can I take the cash?'],
        ['Five minutes before I leave, my boss texts “Got a minute?” What do I do?','Ask what’s up','Pretend I missed it','Walk over','Send a screenshot to a friend'],
        ['Dinner is over. Where am I headed?','Karaoke','Out for a walk','Another drink','Home for a shower'],
        ['An unexpected day off! What’s the plan?','Sleep until noon','Take a day trip','Tidy my room','Binge a whole season'],
        ['What would I love to unwrap at Secret Santa?','A gift card','A handy appliance','Something tasty','An inside joke'],
      ] },
      { title: 'Travel buddies', hint: 'Before you book that trip together', questions: [
        ['The night before a trip, where’s my luggage?','Packed and ready','Spread out on the floor','I’ll pack tomorrow','Just a backpack'],
        ['What would I splurge on?','A hotel','Fine dining','An upgraded seat','An experience'],
        ['It’s pouring on vacation. What do I do?','Stick to the plan','Find a café','Take a bath at the hotel','Head to a mall'],
        ['What do I photograph most on trips?','Street cats','Unflattering shots of friends','Scenery','Every meal'],
        ['Last day abroad. What happens to my spare change?','Buy snacks','Save it for next time','Spend it on capsule toys','Donate it'],
      ] },
    ],
  },
  ja: {
    choose: 'テーマを選ぶ', code: '6桁のクイズコード', join: '挑戦する', error: 'コードが無効です。6桁の数字を確認するか、リンクをもう一度送ってもらってください。',
    own: '自分の答えを選ぼう', guess: '友だちの答えを予想しよう', back: '前の問題', next: '次へ', finish: 'クイズを作成', check: '答え合わせ', reset: 'テーマ選択へ',
    ready: '全問正解できるのは誰？', copy: 'リンクをコピー', share: 'クイズを共有', pass: '友だちにスマホを渡す', edit: '答えを修正',
    note: 'リンクかコードで遊べます。答えはリンクに含まれ、コードを知っていれば誰でも確認できます。',
    you: 'あなたの予想', friend: '友だちの答え', again: '次の人に交代', reply: '同じ5問で出題する', send: '結果をコピー', invite: '私のこと、どれくらい知ってる？5問に挑戦してね！',
    result: '正解数', ratings: ['自己紹介から始めよう','ひとつは通じ合ったね！','まだ秘密が3つ','わかってきたね！','あと1問で満点！','私の日記、読んだ？'],
    decks: [
      { title: 'いつもの仲間', hint: 'つい出てしまう私のクセ', questions: [
        ['「もうすぐ着くよ」と送ったとき、私はどこ？','もう目の前','あと一駅','靴を履いたところ','鍵を探してる'],
        ['グループチャットで一番よくすることは？','面白い画像を送る','既読だけつける','次の集まりを企画','一気に10件返信'],
        ['食べ放題の最後に取るものは？','麺類','フルーツ','もう一皿お肉','アイス'],
        ['友だちが直前に予定をキャンセル。最初に思うのは？','やった、二度寝できる','別の人を誘おう','もう家を出たのに！','大丈夫かな？'],
        ['機種変更で消えたら一番困るのは？','写真','トーク履歴','ゲームのセーブデータ','パスワード'],
      ] },
      { title: '仕事帰り', hint: '同僚は素の私を知ってる？', questions: [
        ['忘年会で航空券が当たった！どこに行く？','東京','ソウル','バンコク','現金に換えられる？'],
        ['終業5分前に上司から「今いい？」。どうする？','用件を聞く','気づかないふり','席まで行く','友だちにスクショを送る'],
        ['食事会の後はどこに行く？','カラオケ','散歩','もう一杯飲みに行く','帰ってシャワー'],
        ['急に休みが1日増えたら？','昼まで寝る','日帰り旅行','部屋の片付け','ドラマを一気見'],
        ['プレゼント交換でもらってうれしいのは？','ギフト券','便利な小型家電','食べ物','内輪ネタのグッズ'],
      ] },
      { title: '旅仲間', hint: '一緒に旅に出る前に', questions: [
        ['旅行前夜、荷造りは？','とっくに完了','床に広げたまま','明日の朝やる','リュックひとつだけ'],
        ['奮発するならどれ？','ホテル','食事','飛行機の座席','体験ツアー'],
        ['旅行先で土砂降り。どうする？','予定通り進む','カフェを探す','ホテルでお風呂','ショッピングモールへ'],
        ['旅先で一番よく撮るのは？','街の猫','友だちの変顔','景色','毎食の写真'],
        ['海外旅行の最終日、余った小銭は？','お菓子を買う','次の旅行まで取っておく','ガチャを回す','寄付する'],
      ] },
    ],
  },
  es: {
    choose: 'Elige un tema', code: 'Código de 6 dígitos', join: 'Jugar', error: 'Código no válido. Revisa los seis dígitos o pide otro enlace.',
    own: 'Elige tu respuesta', guess: 'Adivina qué eligió tu amigo', back: 'Atrás', next: 'Siguiente', finish: 'Crear reto', check: 'Ver resultado', reset: 'Ver temas',
    ready: '¿Quién acertará las cinco?', copy: 'Copiar enlace del reto', share: 'Compartir reto', pass: 'Pasar el celular', edit: 'Editar respuestas',
    note: 'Se juega con el enlace o el código. El enlace contiene las respuestas y cualquiera con el código puede verlas.',
    you: 'Tu elección', friend: 'Su respuesta', again: 'Siguiente jugador', reply: 'Crear mi reto con estas preguntas', send: 'Copiar resultado', invite: '¿Cuánto me conoces? ¡Adivina mis cinco respuestas!',
    result: 'Acerté', ratings: ['¿Nos presentamos otra vez?','¡Al menos coincidimos en una!','Quedan tres secretos','¡Ya me entiendes!','¡Solo faltó una!','¿Leíste mi diario?'],
    decks: [
      { title: 'Amigos de siempre', hint: 'Esas costumbres que me delatan', questions: [
        ['Cuando escribo «ya casi llego», ¿dónde estoy?','En la puerta','A una parada','Recién me puse los zapatos','Buscando las llaves'],
        ['¿Qué suelo hacer en el chat del grupo?','Mandar memes','Leer sin contestar','Organizar la próxima salida','Mandar diez mensajes seguidos'],
        ['Última vuelta al buffet. ¿Qué me sirvo?','Fideos','Fruta','Más carne','Helado'],
        ['Se cancela el plan a última hora. ¿Qué pienso primero?','¡Genial, vuelvo a la cama!','Voy a invitar a alguien más','¡Ya salí de casa!','¿Estará todo bien?'],
        ['Al cambiar de celular, ¿qué me daría más miedo perder?','Fotos','Historial de chats','Progreso en los juegos','Contraseñas'],
      ] },
      { title: 'Después del trabajo', hint: '¿Cuánto saben de mí en la oficina?', questions: [
        ['Gano un vuelo en la fiesta de la empresa. ¿Adónde voy?','Tokio','Seúl','Bangkok','¿Me dan el dinero?'],
        ['Faltan cinco minutos para salir y mi jefe escribe «¿tienes un minuto?». ¿Qué hago?','Pregunto qué pasa','Finjo que no lo vi','Voy a su escritorio','Le mando una captura a un amigo'],
        ['Se acabó la cena. ¿Qué sigue?','Karaoke','Salir a caminar','Otra copa','Una ducha en casa'],
        ['¡Un día libre inesperado! ¿Qué hago?','Dormir hasta el mediodía','Ir de excursión','Ordenar mi cuarto','Ver una temporada completa'],
        ['¿Qué quiero recibir en el amigo secreto?','Una tarjeta de regalo','Un electrodoméstico práctico','Algo rico','Un regalo con una broma interna'],
      ] },
      { title: 'Compañeros de viaje', hint: 'Antes de reservar ese viaje juntos', questions: [
        ['La noche antes del viaje, ¿cómo va mi maleta?','Lista desde hace días','Todo está en el piso','La haré mañana','Solo llevo una mochila'],
        ['¿En qué gastaría un poco más?','Hotel','Restaurantes','Un asiento mejor','Una experiencia'],
        ['Llueve a cántaros durante el viaje. ¿Qué hago?','Sigo con el plan','Busco una cafetería','Me doy un baño en el hotel','Voy al centro comercial'],
        ['¿Qué fotografío más en los viajes?','Gatos callejeros','Fotos chistosas de mis amigos','Paisajes','Cada comida'],
        ['Último día en el extranjero. ¿Qué hago con las monedas?','Compro algo para picar','Las guardo para otro viaje','Las gasto en máquinas de juguetes','Las dono'],
      ] },
    ],
  },
});
