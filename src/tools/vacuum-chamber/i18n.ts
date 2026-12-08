import { defineToolI18n } from '../../i18n/tool';
import type { ItemId, Landmark } from './logic';
import type { Reading } from './props/parts';
import type { Status, View } from './stage';

export interface Strings {
  itemsAria: string;
  stageAria: string;
  loading: string;
  sound: string;
  reset: string;
  speed: string;
  speeds: { slow: string; normal: string; fast: string };
  slowMotion: string;
  /** How far the pump goes: all the way, or the air of some height. */
  stop: string;
  noStop: string;
  /** Camera button; its text is the angle in use. */
  view: string;
  modeAria: string;
  modes: { single: string; duel: string };
  /** Before the A/B switch in a duel: the side the next pick replaces. */
  swap: string;
  /** Button that makes a picture for friends without giving the result away, and its window. */
  ask: string;
  askTitle: string;
  askNote: string;
  share: string;
  saveImage: string;
  copyLink: string;
  close: string;
  unsupported: string;
  note: string;
  client: {
    items: Record<ItemId, string>;
    views: Record<View, string>;
    /** Main button by status. */
    go: Record<Status, string>;
    pressure: string;
    /** The last height passed, over the altitude. */
    places: Record<Landmark, string>;
    /** Heights in feet and temperatures in °F. */
    us: boolean;
    metres: string;
    /** What the third number is. */
    readings: Record<Reading['kind'], string>;
    /** In place of the size once it has burst. */
    burst: string;
    /** Why it happened, once the air is back. */
    why: Record<ItemId, string>;
    /** When the pump stopped too early for anything to happen. */
    held: string;
    duelHint: string;
    /** Duel result: {name} swelled more. */
    win: string;
    tie: string;
    /** Picture for friends. {name} is what is in the jar. */
    toolName: string;
    askSingle: string;
    askDuel: string;
    hidden: string;
    call: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    itemsAria: '要放進真空的東西',
    stageAria: '真空艙 3D 模擬畫面',
    loading: '載入 3D 模擬…',
    sound: '音效',
    reset: '換新的',
    speed: '抽氣速度',
    speeds: { slow: '慢', normal: '正常', fast: '快' },
    slowMotion: '慢動作',
    stop: '抽到哪裡',
    noStop: '抽到底',
    view: '鏡頭',
    modeAria: '怎麼放',
    modes: { single: '一般', duel: '對決' },
    swap: '換',
    ask: '考考朋友',
    askTitle: '讓朋友猜猜看',
    askNote: '圖片不會透露結果。朋友點連結，會直接打開同一組東西，自己抽才知道。',
    share: '分享',
    saveImage: '下載圖片',
    copyLink: '複製連結',
    close: '關閉',
    unsupported: '這個瀏覽器或裝置無法執行 3D 模擬。請換用電腦或較新的手機，並確認沒有開啟省電模式。',
    note: '畫面是物理模擬，不是實際測試；時間有加快，破裂的時機是估計值。請不要自己用玻璃罐抽真空，罐子可能會向內爆裂。',
    client: {
      items: {
        marshmallow: '棉花糖',
        water: '水',
        glove: '橡膠手套',
        balloon: '氣球',
        egg: '水煮蛋',
        coffee: '熱咖啡',
        chips: '洋芋片',
        slime: '史萊姆',
        juice: '鋁箔包',
        drone: '無人機',
        foam: '刮鬍泡',
        pie: '巧克力派',
        cola: '可樂',
        pillow: '壓縮袋',
        feather: '羽毛和\u200b鐵球',
        candle: '蠟燭',
        wrap: '氣泡紙',
        sucker: '吸盤',
        clock: '鬧鐘',
        diamond: '鑽石',
      },
      views: { front: '正面', side: '側面', top: '俯視' },
      go: { ready: '抽掉空氣', pumping: '暫停', paused: '繼續抽', vacuum: '放回空氣', venting: '空氣回來中…', done: '再來一次' },
      pressure: '氣壓',
      places: { ground: '地面', peak: '玉山山頂', everest: '聖母峰頂', plane: '客機高度', armstrong: '體溫就能煮開水', mars: '跟火星差不多', jump: '跳傘最高紀錄', space: '平流層頂' },
      us: false,
      metres: '公尺',
      readings: { size: '大小', temp: '溫度', sound: '聽到的音量', grip: '吸力', air: '剩下的空氣', motor: '馬達出力', left: '剩下的果汁', bottle: '瓶裡的空氣' },
      burst: '破了',
      why: {
        marshmallow: '棉花糖裡全是小氣泡。外面沒有空氣壓著，氣泡就一直脹大；脹到破掉、漏了氣，空氣一回來就被壓扁，變得比原本還小。',
        water: '氣壓越低，水越容易沸騰，22°C 就滾了。沸騰會帶走熱量，所以水越滾越冷，最後自己結成冰。',
        balloon: '外面的空氣變少，裡面的空氣就把氣球越撐越大，直到橡膠撐不住。',
        chips: '袋子是封死的，裡面的空氣出不去。外面的壓力一降，接縫就被撐開。帶零食上高山會鼓起來，也是同樣的原因。',
        foam: '刮鬍泡大部分是氣體。外面的壓力一降，每顆小泡泡都跟著脹大；泡泡破光以後空氣回來，就只剩薄薄一灘。',
        cola: '可樂裡溶了很多二氧化碳。壓力一降，氣體就一口氣跑出來，跟打開瓶蓋一樣，只是猛很多。',
        wrap: '每一顆都是密封的空氣，外面越空就越鼓。撐不住的先破，沒破的等空氣回來又恢復原狀。',
        sucker: '吸盤其實不是「吸」住的，是外面的空氣把它壓在玻璃上。空氣不夠了，它就掉下來。',
        clock: '鬧鐘從頭到尾都在響。聲音要靠空氣傳出來，沒有空氣，你就聽不到了。',
        diamond: '鑽石裡沒有氣體，也沒有水可以沸騰，所以什麼事都沒發生。',
        glove: '手套套在罐口，罐子裡的空氣出不去。外面的空氣一少，裡面的空氣就往手套裡跑，把整隻手撐起來；空氣一回來，它又軟下去。',
        egg: '抽氣時，瓶子裡的空氣會從蛋的旁邊溜出去；放回空氣時，蛋卻把瓶口塞住了。瓶裡沒有空氣，外面的空氣就把蛋一路推進去。',
        coffee: '80°C 的咖啡，到北美最高峰的高度就會滾。沸騰一直帶走熱量，所以熱咖啡不用冰塊，幾秒就變冰咖啡，最後還結冰。',
        slime: '揉史萊姆時會揉進很多小氣泡。外面的壓力一降，氣泡就脹大往上擠；氣泡跑光以後，它會變小，也變透明。',
        juice: '盒子裡有一點空氣。外面的壓力一降，這點空氣就脹大，把果汁從吸管擠出來。空氣回來得比吸管進氣快，盒子就被壓扁了。',
        drone: '螺旋槳要往下推空氣才飛得起來。空氣變少，馬達就越轉越快；到了大約一半，馬達全開也推不動，它就掉下來。空氣回來，又飛得起來了。',
        pie: '中間那層棉花糖全是小氣泡，脹大後把上面的餅乾頂起來，巧克力外殼就裂開了。氣漏掉以後，空氣回來，它就變扁了。',
        pillow: '枕頭被壓扁，是因為袋子裡沒有空氣，外面的空氣一直壓著它。把外面的空氣也抽掉，它就自己彈回來；空氣一回來，又被壓扁。',
        feather: '羽毛平常掉得慢，是因為空氣擋住它。沒有空氣，羽毛和鐵球就掉得一樣快，同時落地。1971 年，太空人在月球上用鐵鎚和羽毛試過。',
        candle: '火需要氧氣。空氣越少，火焰越小、越藍，最後就熄了。煙平常會往上飄，是因為比周圍的空氣輕；空氣沒了，煙就往下掉。',
      },
      held: '在這個高度還沒事。把「抽到哪裡」改成「抽到底」，再試一次。',
      duelHint: '點一樣東西，換掉 {side}',
      win: '{name}脹得比較大！',
      tie: '平手！',
      toolName: '真空挑戰',
      askSingle: '{name}放進真空會怎樣？',
      askDuel: '誰會脹得比較大？',
      hidden: '???',
      call: '先猜，再自己抽抽看',
    },
  },
  en: {
    itemsAria: 'Things to put in the vacuum chamber',
    stageAria: '3D vacuum chamber simulation',
    loading: 'Loading the 3D simulation…',
    sound: 'Sound',
    reset: 'New one',
    speed: 'Pump speed',
    speeds: { slow: 'Slow', normal: 'Normal', fast: 'Fast' },
    slowMotion: 'Slow motion',
    stop: 'Stop at',
    noStop: 'Full vacuum',
    view: 'Camera',
    modeAria: 'What goes in',
    modes: { single: 'Single', duel: 'Versus' },
    swap: 'Swap',
    ask: 'Dare a friend',
    askTitle: 'Let a friend guess',
    askNote: 'The picture does not give the answer away. The link opens with the same things in the chamber, so they have to pump it themselves.',
    share: 'Share',
    saveImage: 'Save image',
    copyLink: 'Copy link',
    close: 'Close',
    unsupported: 'This browser or device cannot run the 3D simulation. Try a computer or a newer phone, and turn off low power mode.',
    note: 'This is a physics simulation, not a real test: time is sped up and the bursting points are estimates. Do not pump the air out of a glass jar at home, because it can implode.',
    client: {
      items: {
        marshmallow: 'Marshmallow',
        water: 'Water',
        glove: 'Rubber glove',
        balloon: 'Balloon',
        egg: 'Boiled egg',
        coffee: 'Hot coffee',
        chips: 'Chips',
        slime: 'Slime',
        juice: 'Juice box',
        drone: 'Drone',
        foam: 'Shaving foam',
        pie: 'Choco pie',
        cola: 'Cola',
        pillow: 'Sealed pillow',
        feather: 'Feather & ball',
        candle: 'Candle',
        wrap: 'Bubble wrap',
        sucker: 'Suction cup',
        clock: 'Alarm clock',
        diamond: 'Diamond',
      },
      views: { front: 'Front', side: 'Side', top: 'Top' },
      go: { ready: 'Pump it out', pumping: 'Pause', paused: 'Keep going', vacuum: 'Let air in', venting: 'Air coming in…', done: 'Go again' },
      pressure: 'Pressure',
      places: { ground: 'Sea level', peak: 'Top of Denali', everest: 'Top of Everest', plane: 'Airliner height', armstrong: 'Armstrong limit', mars: 'Like Mars', jump: 'Skydive record', space: 'Stratopause' },
      us: true,
      metres: 'ft',
      readings: { size: 'Size', temp: 'Temperature', sound: 'What you hear', grip: 'Grip', air: 'Air left', motor: 'Motor power', left: 'Juice left', bottle: 'Air in bottle' },
      burst: 'Burst',
      why: {
        marshmallow: 'A marshmallow is full of tiny air bubbles. With no air pushing in from outside, they swell until they tear and leak. When the air comes back, it squashes what is left smaller than before.',
        water: 'The lower the pressure, the easier water boils: here it boils at 72°F. Boiling carries heat away, so the water gets colder and colder until it freezes itself.',
        balloon: 'With less air outside, the air inside pushes the balloon bigger and bigger until the rubber gives up.',
        chips: 'The bag is sealed, so the air inside has nowhere to go. As the pressure outside drops, it forces the seam open. It is the same reason chip bags puff up in the mountains.',
        foam: 'Shaving foam is mostly gas. As the pressure drops, every little bubble swells. Once they have popped and the air comes back, only a thin puddle is left.',
        cola: 'Cola has a lot of carbon dioxide dissolved in it. When the pressure drops, the gas rushes out all at once, like opening the bottle but far more violent.',
        wrap: 'Every bubble is sealed air, so it bulges as the air outside thins. The weak ones pop, and the rest go back to normal when the air returns.',
        sucker: 'A suction cup does not really suck. The air outside pushes it against the glass. Take enough air away and it falls off.',
        clock: 'The alarm never stopped ringing. Sound needs air to travel through, and without air there is nothing to hear.',
        diamond: 'A diamond has no gas inside and no water to boil, so nothing happens at all.',
        glove: 'The glove is stretched over a jar, so the air in the jar cannot get out. As the air outside thins, the air inside moves into the glove and lifts the whole hand. When the air returns, it flops over again.',
        egg: 'While you pump, air slips out of the bottle past the egg. When the air comes back, the egg plugs the neck. There is almost no air in the bottle, so the air outside pushes the egg right in.',
        coffee: 'Coffee at 176°F boils in the air at the top of Denali. Boiling keeps carrying heat away, so hot coffee turns ice cold without any ice, and then freezes.',
        slime: 'Kneading slime folds in lots of tiny air bubbles. As the pressure drops, they swell and push their way up. Once they are gone, the slime is smaller and clear.',
        juice: 'There is a little air in the box. As the pressure outside drops, that air swells and pushes the juice out through the straw. When the air returns, it cannot get in through the straw fast enough, so it crushes the box.',
        drone: 'Propellers fly by pushing air down. With less air, the motors spin faster to make up for it. At about half the air they are flat out, it is not enough, and the drone drops. Once the air is back, it takes off again.',
        pie: 'The marshmallow in the middle is full of tiny bubbles. They swell, lift the top biscuit and crack the chocolate. Once they have leaked, the returning air squashes it flat.',
        pillow: 'The pillow is only flat because there is no air in the bag and the air outside presses on it. Take that air away too and it springs back by itself. Let the air in and it is squashed again.',
        feather: 'A feather usually falls slowly because air holds it back. With no air, the feather and the ball fall equally fast and land together. An astronaut tried it on the Moon in 1971 with a hammer and a feather.',
        candle: 'Fire needs oxygen. The less air there is, the smaller and bluer the flame, until it goes out. Smoke normally rises because it is lighter than the air around it. With no air around, it sinks.',
      },
      held: 'Nothing gives at this height yet. Set “Stop at” to “Full vacuum” and try again.',
      duelHint: 'Pick something to replace {side}',
      win: '{name} got bigger!',
      tie: 'It’s a tie!',
      toolName: 'Vacuum challenge',
      askSingle: '{name} in a vacuum?',
      askDuel: 'Which one gets bigger?',
      hidden: '???',
      call: 'Guess first, then pump it yourself',
    },
  },
  ja: {
    itemsAria: '真空に入れるもの',
    stageAria: '真空チャンバーの 3D シミュレーション',
    loading: '3D シミュレーションを読み込み中…',
    sound: '効果音',
    reset: '新しくする',
    speed: '空気を抜く速さ',
    speeds: { slow: 'ゆっくり', normal: 'ふつう', fast: '速い' },
    slowMotion: 'スロー再生',
    stop: 'どこまで抜く',
    noStop: '最後まで',
    view: '視点',
    modeAria: '入れ方',
    modes: { single: 'ふつう', duel: '対決' },
    swap: '変更',
    ask: '友だちに出題',
    askTitle: '友だちに予想してもらおう',
    askNote: '画像に結果は写りません。リンクを開くと同じものが入っていて、空気を抜くまで答えは分かりません。',
    share: 'シェア',
    saveImage: '画像を保存',
    copyLink: 'リンクをコピー',
    close: '閉じる',
    unsupported: 'このブラウザまたは端末では 3D シミュレーションを動かせません。パソコンか新しめのスマホで、省電力モードをオフにしてお試しください。',
    note: '画面は物理シミュレーションで、実際の実験ではありません。時間は早送りで、破裂のタイミングは目安です。家でガラスびんの空気を抜くと、内側に割れて危険なのでやめてください。',
    client: {
      items: {
        marshmallow: 'マシュマロ',
        water: '水',
        glove: 'ゴム手袋',
        balloon: '風船',
        egg: 'ゆで卵',
        coffee: 'ホット\u200bコーヒー',
        chips: 'ポテチ',
        slime: 'スライム',
        juice: '紙パック\u200bジュース',
        drone: 'ドローン',
        foam: 'シェービング\u200bフォーム',
        pie: 'マシュマロ\u200bパイ',
        cola: 'コーラ',
        pillow: '圧縮袋',
        feather: '羽根と鉄球',
        candle: 'ろうそく',
        wrap: 'プチプチ',
        sucker: '吸盤',
        clock: '目覚まし時計',
        diamond: 'ダイヤモンド',
      },
      views: { front: '正面', side: '横', top: '上から' },
      go: { ready: '空気を抜く', pumping: '一時停止', paused: '続ける', vacuum: '空気を戻す', venting: '空気が戻り中…', done: 'もう一度' },
      pressure: '気圧',
      places: { ground: '地上', peak: '富士山の頂上', everest: 'エベレスト山頂', plane: '旅客機の高さ', armstrong: '体温で水が沸く', mars: '火星と同じくらい', jump: 'スカイダイブ記録', space: '成層圏のてっぺん' },
      us: false,
      metres: 'm',
      readings: { size: '大きさ', temp: '温度', sound: '聞こえる音量', grip: '吸いつく力', air: '残りの空気', motor: 'モーター出力', left: '残りのジュース', bottle: 'びんの中の空気' },
      burst: '破裂',
      why: {
        marshmallow: 'マシュマロの中は小さな気泡でいっぱいです。外から押す空気がなくなると気泡がふくらみ、やがて破れて空気が漏れます。空気が戻ると押しつぶされ、最初より小さくなります。',
        water: '気圧が低いほど水は沸騰しやすくなり、22℃でも沸きます。沸騰すると熱が奪われるので、水はどんどん冷えて、最後は自分で凍ります。',
        balloon: '外の空気が減ると、中の空気が風船をどんどん押し広げ、ゴムが耐えられなくなると割れます。',
        chips: '袋は密閉されていて、中の空気は逃げられません。外の気圧が下がると継ぎ目が押し開かれます。山の上でお菓子の袋がふくらむのと同じ理由です。',
        foam: 'シェービングフォームはほとんどが気体です。気圧が下がると小さな泡が一つ一つふくらみます。泡が破れたあとに空気が戻ると、薄く残るだけです。',
        cola: 'コーラには二酸化炭素がたくさん溶けています。気圧が下がると一気に飛び出します。ふたを開けたときと同じですが、ずっと激しくなります。',
        wrap: '一粒一粒が密閉された空気なので、外の空気が薄くなるほどふくらみます。弱い粒から破れ、残った粒は空気が戻ると元どおりです。',
        sucker: '吸盤は「吸って」いるのではなく、外の空気がガラスに押しつけています。空気が足りなくなると落ちます。',
        clock: '目覚ましはずっと鳴り続けています。音は空気を伝わって届くので、空気がないと聞こえません。',
        diamond: 'ダイヤモンドの中には気体も、沸騰する水もありません。だから何も起きません。',
        glove: '手袋をびんの口にかぶせてあるので、中の空気は逃げられません。外の空気が減ると、中の空気が手袋に流れ込み、手が立ち上がります。空気が戻ると、またしおれます。',
        egg: '空気を抜くと、びんの中の空気は卵のすき間から逃げていきます。空気を戻すと、今度は卵が口をふさぎます。中はほぼ空っぽなので、外の空気が卵を押し込みます。',
        coffee: '80℃のコーヒーは、富士山よりずっと高い約6,000mの気圧で沸騰します。沸騰すると熱が奪われ続けるので、氷なしでアイスコーヒーになり、最後は凍ります。',
        slime: 'スライムをこねると、小さな気泡がたくさん入ります。気圧が下がると気泡がふくらんで上に押し上げます。気泡が抜けると、小さくなって透明になります。',
        juice: 'パックの中には少しだけ空気があります。外の気圧が下がるとその空気がふくらみ、ストローからジュースを押し出します。空気が戻るときはストローからの空気が間に合わず、パックがつぶれます。',
        drone: 'プロペラは空気を下に押して飛びます。空気が減るとモーターは速く回って補いますが、半分ほどになると全開でも足りず、落ちます。空気が戻ると、また飛び上がります。',
        pie: '真ん中のマシュマロは小さな気泡でいっぱいです。ふくらんで上のビスケットを持ち上げ、チョコが割れます。気泡が破れたあとに空気が戻ると、ぺたんこになります。',
        pillow: '枕がぺたんこなのは、袋の中に空気がなく、外の空気に押されているからです。外の空気も抜くと、自分でふくらみます。空気が戻ると、またつぶれます。',
        feather: '羽根がゆっくり落ちるのは、空気がじゃまをするからです。空気がなければ、羽根も鉄球も同じ速さで落ち、同時に着きます。1971年には、宇宙飛行士が月でハンマーと羽根を落として確かめました。',
        candle: '火には酸素が必要です。空気が減るほど炎は小さく青くなり、最後は消えます。煙が上るのは、まわりの空気より軽いからです。空気がなくなると、煙は下に落ちます。',
      },
      held: 'この高さではまだ平気です。「どこまで抜く」を「最後まで」にして、もう一度どうぞ。',
      duelHint: '選んだものが {side} と入れ替わります',
      win: '{name}のほうが大きい！',
      tie: '引き分け！',
      toolName: '真空チャレンジ',
      askSingle: '{name}を真空に入れると？',
      askDuel: '大きくふくらむのはどっち？',
      hidden: '???',
      call: '予想してから、自分で空気を抜こう！',
    },
  },
});
