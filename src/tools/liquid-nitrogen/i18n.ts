import { defineToolI18n } from '../../i18n/tool';
import type { End, ReadingKind, Test, ThingId } from './logic';
import type { Status, View } from './stage';

export interface Strings {
  itemsAria: string;
  stageAria: string;
  testsAria: string;
  loading: string;
  sound: string;
  reset: string;
  slowMotion: string;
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
    items: Record<ThingId, string>;
    views: Record<View, string>;
    /** Main button by status. */
    go: Record<Status, string>;
    tests: Record<Test, string>;
    /** Over the clock; {x} is how much faster than real time. */
    time: string;
    core: string;
    readings: Record<ReadingKind, string>;
    yes: string;
    no: string;
    never: string;
    /** How a blow ended, short, for a duel's side and the clip. */
    ends: Record<End, string>;
    /** The same, as the line over the picture after a single run. */
    headlines: Record<End, string>;
    /** After warming up: {time} is how long it really took. */
    warmed: string;
    /** Why it broke, held or bounced, once frozen. */
    why: Record<ThingId, string>;
    /** What warming up did to it. */
    thaw: Record<ThingId, string>;
    /** Taken out too soon: it was still soft. */
    soft: string;
    /** The superconductor came out before it was cold enough to float. */
    notCold: string;
    duelHint: string;
    /** Duel result: {name} broke worse. */
    win: string;
    bothBroke: string;
    neitherBroke: string;
    /** Picture for friends. {name} is what goes in. */
    toolName: string;
    askSingle: string;
    askDuel: string;
    askDuelTest: Record<'hit' | 'drop', string>;
    hidden: string;
    call: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    itemsAria: '要放進液態氮的東西',
    stageAria: '液態氮 3D 模擬畫面',
    testsAria: '拿出來以後要做什麼',
    loading: '載入 3D 模擬…',
    sound: '音效',
    reset: '換新的',
    slowMotion: '慢動作',
    view: '鏡頭',
    modeAria: '怎麼放',
    modes: { single: '一般', duel: '對決' },
    swap: '換',
    ask: '考考朋友',
    askTitle: '讓朋友猜猜看',
    askNote: '圖片不會透露結果。朋友點連結，會直接打開同一組東西，自己試才知道。',
    share: '分享',
    saveImage: '下載圖片',
    copyLink: '複製連結',
    close: '關閉',
    unsupported: '這個瀏覽器或裝置無法執行 3D 模擬。請換用電腦或較新的手機，並確認沒有開啟省電模式。',
    note: '畫面是物理模擬，不是實際測試：時間有加快，凍透要多久、會不會碎都是估計值。液態氮會造成嚴重凍傷，也會讓密閉空間缺氧，請不要自己操作。',
    client: {
      items: {
        rose: '玫瑰',
        banana: '香蕉',
        balloon: '氣球',
        ball: '橡膠球',
        tomato: '番茄',
        egg: '雞蛋',
        grapes: '葡萄',
        strawberry: '草莓',
        lettuce: '生菜',
        tennis: '網球',
        hose: '橡膠水管',
        slime: '史萊姆',
        magnet: '超導體',
        spoon: '湯匙',
      },
      views: { front: '正面', side: '側面', top: '俯視' },
      go: { ready: '放進液態氮', lowering: '放進去…', soaking: '拿出來', lifting: '拿出來…', out: '選一個', testing: '…', done: '再來一次' },
      tests: { hit: '鎚子敲', drop: '摔下去', warm: '放著回溫' },
      time: '時間 {x}',
      core: '中心溫度',
      readings: { frozen: '凍透', size: '大小', float: '超導', steel: '變脆' },
      yes: '是',
      no: '還沒',
      never: '不會',
      ends: { shatter: '碎了', crack: '裂開', hold: '沒碎', squash: '扁了', bounce: '彈開', burst: '破了' },
      headlines: { shatter: '碎成一地！', crack: '裂成幾塊', hold: '沒碎！', squash: '被壓扁了', bounce: '彈開了', burst: '破了！' },
      warmed: '回溫了 {time}',
      why: {
        rose: '花瓣很薄又含水，幾十秒就凍透。冷到這種程度的花瓣像玻璃一樣又硬又脆，一碰就碎成片。',
        banana: '凍透的香蕉硬得像木頭，摔下去只會「叩」一聲，硬到能拿來敲釘子；但鎚子的力量大得多，還是會把它敲碎。',
        balloon: '氣球裡的空氣冷到 −190°C 左右，氧氣和大部分的氮氣都變成液體，體積剩不到 2%，氣球就扁了。橡膠也凍成像玻璃一樣，所以一敲就裂。',
        ball: '橡膠冷到大約 −65°C 以下會失去彈性，變得像玻璃一樣脆。空心球的壁很薄，一兩分鐘就凍透，摔下去就碎。',
        tomato: '番茄九成以上是水，凍透就像一顆冰球。這麼冷的冰非常脆，鎚子敲下去會碎成冰渣；摔的力量小一些，就裂成幾塊。',
        egg: '蛋裡的水結冰時會膨脹約 9%，把蛋殼從裡面撐裂。凍透的蛋又硬又脆，連蛋白和蛋黃一起碎開。',
        grapes: '葡萄很小，一兩分鐘就凍成冰彈珠。從一公尺高掉下來，每顆的力量不夠打碎自己，所以像彈珠一樣彈開；鎚子一敲就碎。',
        strawberry: '草莓大部分是水，凍透以後像冰一樣又硬又脆。摔下去會裂開，鎚子一敲就碎成冰渣。',
        lettuce: '生菜葉只有零點幾公釐厚，十幾秒就凍透，像一片薄玻璃，摔一下就碎。',
        tennis: '網球的橡膠內膽冷到 −65°C 以下就變脆，外面的毛氈也凍硬了。摔下去會裂開，鎚子敲下去就碎。',
        hose: '水管的橡膠冷到 −50°C 以下就彎不動，像一根玻璃管，摔下去會斷，敲下去碎成好幾截。',
        slime: '史萊姆大部分是水，凍透就變成一塊冰。原本軟趴趴的它，摔下去會像玻璃一樣碎開。',
        magnet: '黑色圓片是一種陶瓷，冷到 −181°C 以下變成超導體，會把磁鐵的磁場「釘」住，所以能浮在磁鐵上方。它本來就是陶瓷，鎚子一敲就碎。',
        spoon: '不鏽鋼到了液態氮的溫度還是很強韌，不會變脆，所以裝液態氮的容器也常用不鏽鋼做。湯匙只會結霜，敲下去叮噹響。',
      },
      thaw: {
        rose: '冰晶把花瓣的細胞撐破了，退冰後花瓣會變軟、顏色變暗，回不到原本的樣子。',
        banana: '冷凍破壞了香蕉皮的細胞，裡面的酵素和氧氣接觸，退冰後外皮很快變黑、變軟。',
        balloon: '空氣變暖、液體變回氣體，體積又漲回來，氣球恢復原本的大小。',
        ball: '橡膠回到 −65°C 以上就恢復彈性，表面的霜融成水，球又能彈了。',
        tomato: '冰晶撐破了細胞，退冰後番茄變得軟爛、皺皮、出水。要退冰到中心，得花好幾個小時。',
        egg: '蛋殼在冷凍時就裂了；退冰後蛋黃會變得像果凍一樣黏稠，不會變回原本的樣子。',
        grapes: '細胞在冷凍時破掉了，退冰後葡萄變軟、皺皮。',
        strawberry: '冷凍讓草莓的細胞破掉，退冰後變軟，流出很多汁。',
        lettuce: '細胞被冰晶撐破，退冰後葉子變得軟爛、顏色變深，再也不脆了。',
        tennis: '橡膠回溫後恢復彈性，表面的霜融掉，看起來跟原本差不多。',
        hose: '回到 −50°C 以上，水管又能彎了，表面的霜融成水珠。',
        slime: '冰融化後，史萊姆又變回軟軟的一坨，慢慢攤開。',
        magnet: '圓片升溫超過 −181°C 就不再是超導體，撐不住了，落回磁鐵上。',
        spoon: '霜融成水珠，湯匙什麼事都沒有。',
      },
      soft: '還沒凍透，裡面還是軟的。泡久一點，等「凍透」到 100% 再拿出來試試。',
      notCold: '圓片還不夠冷：整塊都要低於 −181°C 才會變成超導體、浮在磁鐵上。泡久一點再拿出來試試。',
      duelHint: '點一樣東西，換掉 {side}',
      win: '{name}碎得比較慘！',
      bothBroke: '兩個都碎了！',
      neitherBroke: '兩個都沒碎！',
      toolName: '液態氮挑戰',
      askSingle: '{name}泡液態氮會怎樣？',
      askDuel: '泡過液態氮，誰會碎？',
      askDuelTest: { hit: '鎚子敲下去，誰會碎？', drop: '一起摔下去，誰會碎？' },
      hidden: '???',
      call: '先猜，再自己試試看',
    },
  },
  en: {
    itemsAria: 'Things to put in liquid nitrogen',
    stageAria: '3D liquid nitrogen simulation',
    testsAria: 'What to do with it',
    loading: 'Loading the 3D simulation…',
    sound: 'Sound',
    reset: 'New one',
    slowMotion: 'Slow motion',
    view: 'Camera',
    modeAria: 'What goes in',
    modes: { single: 'Single', duel: 'Versus' },
    swap: 'Swap',
    ask: 'Dare a friend',
    askTitle: 'Let a friend guess',
    askNote: 'The picture does not give the answer away. The link opens with the same things ready, so they have to try it themselves.',
    share: 'Share',
    saveImage: 'Save image',
    copyLink: 'Copy link',
    close: 'Close',
    unsupported: 'This browser or device cannot run the 3D simulation. Try a computer or a newer phone, and turn off low power mode.',
    note: 'This is a physics simulation, not a real test: time is sped up, and how long things take to freeze and whether they break are estimates. Liquid nitrogen causes severe cold burns and can push the oxygen out of a closed room, so do not try this yourself.',
    client: {
      items: {
        rose: 'Rose',
        banana: 'Banana',
        balloon: 'Balloon',
        ball: 'Rubber ball',
        tomato: 'Tomato',
        egg: 'Egg',
        grapes: 'Grapes',
        strawberry: 'Strawberry',
        lettuce: 'Lettuce',
        tennis: 'Tennis ball',
        hose: 'Rubber hose',
        slime: 'Slime',
        magnet: 'Superconductor',
        spoon: 'Steel spoon',
      },
      views: { front: 'Front', side: 'Side', top: 'Top' },
      go: { ready: 'Dip it in', lowering: 'Going in…', soaking: 'Take it out', lifting: 'Taking it out…', out: 'Pick one', testing: '…', done: 'Again' },
      tests: { hit: 'Hammer', drop: 'Drop it', warm: 'Let it warm' },
      time: 'Time {x}',
      core: 'Center',
      readings: { frozen: 'Frozen', size: 'Size', float: 'Superconducting', steel: 'Brittle' },
      yes: 'Yes',
      no: 'Not yet',
      never: 'Never',
      ends: { shatter: 'Shattered', crack: 'Cracked', hold: 'Held', squash: 'Squashed', bounce: 'Bounced', burst: 'Popped' },
      headlines: { shatter: 'It shattered!', crack: 'It cracked apart', hold: 'It held!', squash: 'It got squashed', bounce: 'It bounced', burst: 'It popped!' },
      warmed: 'Warmed up in {time}',
      why: {
        rose: 'Petals are thin and full of water, so they freeze through in well under a minute. That cold, they turn as hard and brittle as glass and break into shards at a touch.',
        banana: 'A frozen banana is hard enough to hammer a nail into wood, and a drop only makes it knock like a block of wood. A real hammer blow carries far more energy, though, and breaks it.',
        balloon: 'The air inside cools to about −190°C, where the oxygen and most of the nitrogen turn to liquid. Less than 2% of the volume is left, so the balloon goes flat. The rubber turns glassy too, so a blow cracks it.',
        ball: 'Below about −65°C rubber stops being rubbery and turns as brittle as glass. A hollow ball has a thin wall, so it freezes through in a minute or two and shatters when dropped.',
        tomato: 'A tomato is more than 90% water, so frozen through it is a ball of ice. Ice that cold is very brittle: the hammer turns it to slush, and a drop cracks it into chunks.',
        egg: 'Water expands by about 9% as it freezes, which cracks the shell from the inside. Frozen through, the white and the yolk break apart with it.',
        grapes: 'Grapes are small and freeze into icy marbles in a minute or two. Dropped from about 3 ft, each one is too light to break itself, so they bounce like marbles. A hammer smashes them.',
        strawberry: 'A strawberry is mostly water, so frozen through it is as hard and brittle as ice. A drop cracks it and a hammer smashes it to bits.',
        lettuce: 'A lettuce leaf is a fraction of a millimeter thick and freezes through in seconds. It turns into a sheet of thin glass that breaks when dropped.',
        tennis: 'The rubber core turns brittle below about −65°C and the felt freezes stiff. A drop cracks it open and a hammer shatters it.',
        hose: 'Below about −50°C the hose can no longer bend. It behaves like a glass tube: a drop breaks it and a hammer smashes it into pieces.',
        slime: 'Slime is mostly water, so frozen through it is a lump of ice. Floppy a minute ago, it shatters like glass when dropped.',
        magnet: 'The black disc is a ceramic that becomes a superconductor below −181°C. It pins the magnet’s field in place, so it floats above the magnet. It is still a ceramic, so a hammer breaks it.',
        spoon: 'Stainless steel stays tough even at liquid nitrogen temperatures, which is why dewars are made of it. The spoon frosts over and rings, but nothing breaks.',
      },
      thaw: {
        rose: 'Ice crystals burst the petals’ cells, so once thawed they go limp and dark and never look fresh again.',
        banana: 'Freezing broke the cells in the peel, letting its enzymes meet the air. After thawing the skin turns black and soft fast.',
        balloon: 'The air warms up and the liquid turns back into gas, so the balloon grows back to its old size.',
        ball: 'Above about −65°C the rubber gets its bounce back, and the frost melts into water.',
        tomato: 'Ice crystals burst its cells, so a thawed tomato is soft, wrinkly and leaking juice. Thawing all the way to the middle takes hours.',
        egg: 'The shell cracked while it froze, and after thawing the yolk stays thick and jelly-like instead of going back to normal.',
        grapes: 'Their cells broke while frozen, so they thaw soft and wrinkly.',
        strawberry: 'Freezing burst its cells, so it thaws soft and loses a lot of juice.',
        lettuce: 'Ice crystals burst its cells, so it thaws limp, dark and soggy, never crisp again.',
        tennis: 'The rubber gets its bounce back as it warms and the frost melts, so it looks much as it did.',
        hose: 'Above about −50°C the hose bends again, and the frost melts into drops.',
        slime: 'Once the ice melts, the slime is a floppy blob again and slowly spreads out.',
        magnet: 'Once the disc warms past −181°C it is no longer a superconductor, so it drops back onto the magnet.',
        spoon: 'The frost melts into drops of water and the spoon is fine.',
      },
      soft: 'It was not frozen through yet, so the middle was still soft. Leave it in until Frozen reads 100%, then try again.',
      notCold: 'The disc was not cold enough. All of it has to be below −181°C before it turns superconducting and floats over the magnet. Leave it in longer and try again.',
      duelHint: 'Tap something to replace {side}',
      win: '{name} broke worse!',
      bothBroke: 'Both broke!',
      neitherBroke: 'Neither broke!',
      toolName: 'Liquid nitrogen dare',
      askSingle: '{name} in liquid nitrogen: what happens?',
      askDuel: 'Frozen in liquid nitrogen: which one breaks?',
      askDuelTest: { hit: 'One hammer blow: which one breaks?', drop: 'Drop them both: which one breaks?' },
      hidden: '???',
      call: 'Guess first, then try it',
    },
  },
  ja: {
    itemsAria: '液体窒素に入れるもの',
    stageAria: '液体窒素の 3D シミュレーション',
    testsAria: '取り出したあとにすること',
    loading: '3D シミュレーションを読み込み中…',
    sound: '効果音',
    reset: '新しくする',
    slowMotion: 'スロー',
    view: 'カメラ',
    modeAria: '入れ方',
    modes: { single: 'ふつう', duel: '対決' },
    swap: '入れ替え',
    ask: '友だちに出題',
    askTitle: '友だちに予想してもらう',
    askNote: '画像には結果が写りません。リンクを開くと同じものが用意されていて、自分で試すまで答えはわかりません。',
    share: '共有',
    saveImage: '画像を保存',
    copyLink: 'リンクをコピー',
    close: '閉じる',
    unsupported: 'このブラウザーや端末では 3D シミュレーションを動かせません。パソコンか新しめのスマホで、低電力モードをオフにしてお試しください。',
    note: '物理シミュレーションで、実際の実験ではありません。時間は早送りで、凍るまでの時間や割れるかどうかは推定値です。液体窒素はひどい凍傷を起こし、閉め切った部屋では酸欠の危険もあるので、自分で試さないでください。',
    client: {
      items: {
        rose: 'バラ',
        banana: 'バナナ',
        balloon: '風船',
        ball: 'ゴムボール',
        tomato: 'トマト',
        egg: '卵',
        grapes: 'ぶどう',
        strawberry: 'いちご',
        lettuce: 'レタス',
        tennis: 'テニスボール',
        hose: 'ゴムホース',
        slime: 'スライム',
        magnet: '超伝導体',
        spoon: 'スプーン',
      },
      views: { front: '正面', side: '横', top: '上' },
      go: { ready: '液体窒素へ', lowering: '浸けています…', soaking: '取り出す', lifting: '取り出し中…', out: 'どれか選ぶ', testing: '…', done: 'もう一度' },
      tests: { hit: 'ハンマー', drop: '落とす', warm: '常温に戻す' },
      time: '時間 {x}',
      core: '中心の温度',
      readings: { frozen: '凍った割合', size: '大きさ', float: '超伝導', steel: 'もろさ' },
      yes: 'あり',
      no: 'まだ',
      never: '変わらない',
      ends: { shatter: '粉々', crack: '割れた', hold: '無事', squash: 'つぶれた', bounce: '跳ねた', burst: '割れた' },
      headlines: { shatter: '粉々に割れた！', crack: 'いくつかに割れた', hold: '割れなかった！', squash: 'つぶれた', bounce: '跳ね返った', burst: '割れた！' },
      warmed: '常温まで {time}',
      why: {
        rose: '花びらは薄くて水分が多いので、1 分もかからず芯まで凍ります。ここまで冷えた花びらはガラスのように硬くもろく、少しの衝撃でパリパリに砕けます。',
        banana: '凍ったバナナは木材のように硬く、釘が打てるほどです。落としてもコツンと鳴るだけですが、ハンマーで叩くとさすがに割れます。',
        balloon: '中の空気が −190°C 近くまで冷え、酸素と窒素の大半が液体になります。体積が 2% 以下になるので風船はぺしゃんこに。ゴムもガラスのようになるので、叩くと割れます。',
        ball: 'ゴムはおよそ −65°C より冷えると弾力を失い、ガラスのようにもろくなります。中が空洞のボールは壁が薄く、1〜2 分で芯まで凍るので、落とすと砕けます。',
        tomato: 'トマトは 9 割以上が水なので、凍りきると氷の玉と同じです。この温度の氷はとてももろく、ハンマーなら粉々、落とすといくつかに割れます。',
        egg: '水は凍ると体積が約 9% 増えるので、殻が内側から押されてひびが入ります。芯まで凍った卵は、白身も黄身もいっしょに砕けます。',
        grapes: 'ぶどうは小さいので 1〜2 分で凍ってビー玉のようになります。1 m の高さから落としても一粒一粒が軽く、割れずにビー玉のように跳ねます。ハンマーなら砕けます。',
        strawberry: 'いちごはほとんどが水なので、凍りきると氷のように硬くもろくなります。落とすと割れ、ハンマーで叩くと粉々になります。',
        lettuce: 'レタスの葉は厚さ 1 mm もなく、十数秒で芯まで凍ります。薄いガラス板のようになり、落とすだけで砕けます。',
        tennis: '中のゴムが −65°C ほどでもろくなり、表面のフェルトもカチカチに凍ります。落とすと割れ、ハンマーで叩くと砕けます。',
        hose: 'ゴムホースは −50°C ほどで曲がらなくなり、ガラスの管のようになります。落とすと折れ、叩くといくつにも砕けます。',
        slime: 'スライムはほとんどが水なので、凍りきると氷のかたまりです。さっきまでぐにゃぐにゃだったのに、落とすとガラスのように割れます。',
        magnet: '黒い円盤はセラミックの一種で、−181°C より冷えると超伝導体になり、磁石の磁場をピン止めして磁石の上に浮きます。もともとセラミックなので、ハンマーで叩くと割れます。',
        spoon: 'ステンレスは液体窒素の温度でも粘り強く、もろくなりません。液体窒素の容器にステンレスが使われるのもそのためです。スプーンは霜がつき、叩くとカンと鳴るだけです。',
      },
      thaw: {
        rose: '氷の結晶が花びらの細胞を壊したので、解けると花びらはしおれて黒ずみ、元には戻りません。',
        banana: '凍らせたことで皮の細胞が壊れ、酵素が空気に触れます。解けると皮はすぐに真っ黒でやわらかくなります。',
        balloon: '空気が温まって液体が気体に戻り、風船は元の大きさまでふくらみます。',
        ball: 'ゴムが −65°C より温かくなると弾力が戻り、表面の霜は水になります。',
        tomato: '氷の結晶で細胞が壊れたので、解けるとぶよぶよで皮がしわしわになり、汁が出ます。中心まで解けるには何時間もかかります。',
        egg: '殻は凍るときに割れていて、解けても黄身はゼリーのようにねっとりしたまま元に戻りません。',
        grapes: '凍るときに細胞が壊れたので、解けるとやわらかく、皮がしわしわになります。',
        strawberry: '凍ったときに細胞が壊れたので、解けるとやわらかくなり、汁がたくさん出ます。',
        lettuce: '氷の結晶で細胞が壊れ、解けるとしなしなで色も濃くなり、シャキッとは戻りません。',
        tennis: 'ゴムが温まると弾力が戻り、霜も解けて、見た目はほぼ元どおりです。',
        hose: '−50°C より温かくなるとホースはまた曲がるようになり、霜は水滴になります。',
        slime: '氷が解けると、スライムはまたぐにゃぐにゃのかたまりに戻り、ゆっくり広がります。',
        magnet: '円盤が −181°C より温まると超伝導ではなくなり、浮いていられずに磁石の上に落ちます。',
        spoon: '霜が水滴になるだけで、スプーンは何ともありません。',
      },
      soft: 'まだ芯まで凍っていなくて、中はやわらかいままでした。「凍った割合」が 100% になるまで待ってから試してみてください。',
      notCold: '円盤がまだ冷えきっていませんでした。全体が −181°C より冷えて初めて超伝導体になり、磁石の上に浮きます。もう少し長く浸けてから試してみてください。',
      duelHint: 'タップして {side} を入れ替え',
      win: '{name}のほうがひどく割れた！',
      bothBroke: 'どちらも割れた！',
      neitherBroke: 'どちらも割れなかった！',
      toolName: '液体窒素チャレンジ',
      askSingle: '{name}を液体窒素に入れると？',
      askDuel: '液体窒素で凍らせたら、割れるのはどっち？',
      askDuelTest: { hit: 'ハンマーで叩いたら、割れるのはどっち？', drop: '一緒に落としたら、割れるのはどっち？' },
      hidden: '???',
      call: '予想してから試してみよう',
    },
  },
});
