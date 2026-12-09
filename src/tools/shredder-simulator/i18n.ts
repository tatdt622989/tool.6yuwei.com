import { defineToolI18n } from '../../i18n/tool';
import type { ItemId } from './logic';
import type { View } from './stage';

/** What the machine is doing, as the display says it. */
export type Doing = 'ready' | 'run' | 'trip' | 'reverse' | 'pause' | 'giveup' | 'shredded' | 'jammed';

export interface Strings {
  itemsAria: string;
  stageAria: string;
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
    items: Record<ItemId, string>;
    views: Record<View, string>;
    /** Main button: start, pause, go on, again. */
    go: { ready: string; running: string; paused: string; done: string };
    load: string;
    peak: string;
    /** Seconds, after the number. */
    seconds: string;
    doing: Record<Doing, string>;
    /** After an overload: which try this is, {n} of {max}. */
    tryN: string;
    /** Single result over the explanation. {t} is the time it took. */
    shredded: string;
    jammed: string;
    /** Why it went the way it did. */
    why: Record<ItemId, string>;
    duelHint: string;
    /** Duel result: {name} was harder to shred. */
    win: string;
    tie: string;
    /** Picture for friends. {name} is what is in the hopper. */
    toolName: string;
    askSingle: string;
    askDuel: string;
    hidden: string;
    call: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    itemsAria: '要丟進粉碎機的東西',
    stageAria: '工業粉碎機 3D 模擬畫面',
    loading: '載入 3D 模擬…',
    sound: '音效',
    reset: '換新的',
    slowMotion: '慢動作',
    view: '鏡頭',
    modeAria: '怎麼丟',
    modes: { single: '一般', duel: '對決' },
    swap: '換',
    ask: '考考朋友',
    askTitle: '讓朋友猜猜看',
    askNote: '圖片不會透露結果。朋友點連結，會直接打開同一組東西，自己開機才知道。',
    share: '分享',
    saveImage: '下載圖片',
    copyLink: '複製連結',
    close: '關閉',
    unsupported: '這個瀏覽器或裝置無法執行 3D 模擬。請換用電腦或較新的手機，並確認沒有開啟省電模式。',
    note: '畫面是物理模擬，不是實際測試。機器是一台中型雙軸粉碎機，負載和碎不碎得了，是依材料和大小估計的。真的粉碎機運轉時，任何人都不可以把手伸進進料口。',
    client: {
      items: {
        watermelon: '西瓜',
        coconut: '椰子',
        basketball: '籃球',
        teddy: '泰迪熊',
        foam: '保麗龍',
        box: '紙箱',
        bottle: '寶特瓶',
        cans: '鋁罐',
        glass: '玻璃瓶',
        cds: '光碟',
        pencils: '鉛筆',
        keyboard: '鍵盤',
        paper: '影印紙',
        ice: '冰塊',
        plank: '木板',
        drive: '硬碟',
        toycar: '合金車',
        tyre: '輪胎',
        bowling: '保齡球',
        steel: '鋼棒',
      },
      views: { front: '正面', side: '側面', top: '俯視' },
      go: { ready: '開機', running: '暫停', paused: '繼續', done: '再來一次' },
      load: '馬達負載',
      peak: '最高',
      seconds: '秒',
      doing: { ready: '待機', run: '運轉中', trip: '過載！', reverse: '反轉中', pause: '再試一次', giveup: '放棄了', shredded: '碎完了', jammed: '卡住了' },
      tryN: '第 {n}/{max} 次',
      shredded: '碎完了，花了 {t} 秒。',
      jammed: '機器試了 3 次都咬不動，放棄了。',
      why: {
        watermelon: '西瓜九成以上是水，果肉一點也不硬，刀鉤一勾就散開，馬達幾乎不用出力。濺得到處都是的是果汁。',
        coconut: '椰子殼是一層又硬又韌的纖維，比西瓜難咬得多，但整顆不大，刀鉤咬幾下就裂開，裡面的椰子水跟著噴出來。',
        basketball: '籃球裡的空氣比外面的壓力高，刀鉤一刺破就「砰」一聲。洩了氣以後只剩一層橡膠皮，很容易撕成一條一條。',
        teddy: '絨布和棉花又軟又輕，馬達幾乎不費力。只是棉花會被刀軸甩得滿天飛。',
        foam: '保麗龍有九成以上是空氣，非常好碎。碎掉的小顆粒很輕，又容易帶靜電，會黏得到處都是。',
        box: '紙箱裡面是空的，刀鉤只要撕開幾層紙板。它會先被擠扁，再被扯成一條一條。',
        bottle: '空寶特瓶很薄。蓋子轉緊時裡面還關著空氣，被擠扁的瞬間會「啪」一聲，之後就撕成透明的長條。',
        cans: '鋁罐的罐身只有 0.1 公釐左右厚，一夾就扁、一扯就開。碎鋁片是資源回收最常見的東西之一。',
        glass: '玻璃很硬但很脆，刀鉤一碰就碎，根本不用切。工廠通常不用這種機器碎玻璃，因為玻璃會很快把刀片磨鈍。',
        cds: '光碟是一層薄薄的塑膠，很脆，會碎成會反光的小碎片。銷毀光碟和硬碟，正是粉碎機常見的工作。',
        pencils: '鉛筆是木頭包著筆芯，一整綑擠在一起，刀鉤要同時切斷很多根，所以比看起來吃力。',
        keyboard: '鍵盤外殼是硬塑膠，裡面是薄膜和電路板。外殼一被撕開，鍵帽就一顆顆蹦出來。',
        paper: '一張紙很好撕，但 500 張疊在一起就像一塊木頭，刀鉤要一次切斷好幾百層，負載比想像中高。',
        ice: '冰很硬，但很脆，會碎成一塊一塊，而不是被拉長撕開。碎冰被甩出來時，會飛得比你想的還高。',
        plank: '木頭的纖維很強韌，所以要從一端慢慢啃。木材和棧板，正是雙軸粉碎機每天在處理的東西。',
        drive: '硬碟外殼是鋁做的，裡面有鋼製的馬達和碟片。專門銷毀硬碟的粉碎機就是這種構造，碎到資料讀不出來。',
        toycar: '合金車是鋅合金鑄的，金屬殼有好幾公釐厚。馬達會明顯變慢、聲音變低，但還在這台機器能處理的範圍內。',
        tyre: '橡膠被拉的時候會伸長，不會馬上斷，第一口咬得太吃力，馬達過載。機器停下來反轉，讓刀鉤換個地方咬，第二次就咬進去了。',
        bowling: '保齡球又圓又硬，比刀鉤之間的空隙大得多，刀鉤勾不住，只能一直把它敲起來。每敲一下負載就往上衝，試了 3 次，機器就放棄了。更大台的粉碎機才咬得動它。',
        steel: '實心鋼棒不會被撕開，要把它扯斷需要的力量，遠遠超過這台機器的馬達。過載、反轉、再試，3 次都不行，機器就停了。工廠會先用剪床把鋼材剪短再處理。',
      },
      duelHint: '點一樣東西，換掉 {side}',
      win: '{name}比較難碎！',
      tie: '平手！',
      toolName: '粉碎機挑戰',
      askSingle: '{name}丟進粉碎機會怎樣？',
      askDuel: '哪一個比較難碎？',
      hidden: '???',
      call: '先猜，再自己開機看看',
    },
  },
  en: {
    itemsAria: 'Things to drop into the shredder',
    stageAria: '3D industrial shredder simulation',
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
    askNote: 'The picture does not give the answer away. The link opens with the same things in the hopper, so they have to start the shredder themselves.',
    share: 'Share',
    saveImage: 'Save image',
    copyLink: 'Copy link',
    close: 'Close',
    unsupported: 'This browser or device cannot run the 3D simulation. Try a computer or a newer phone, and turn off low power mode.',
    note: 'This is a physics simulation, not a real test. The machine is a mid-size twin-shaft shredder; the loads and what it can or cannot shred are estimates from each material and size. Never reach into a real shredder’s hopper while it can run.',
    client: {
      items: {
        watermelon: 'Watermelon',
        coconut: 'Coconut',
        basketball: 'Basketball',
        teddy: 'Teddy bear',
        foam: 'Foam block',
        box: 'Cardboard box',
        bottle: 'Plastic bottle',
        cans: 'Soda cans',
        glass: 'Glass bottle',
        cds: 'CDs',
        pencils: 'Pencils',
        keyboard: 'Keyboard',
        paper: 'Ream of paper',
        ice: 'Ice block',
        plank: 'Wood plank',
        drive: 'Hard drive',
        toycar: 'Die-cast car',
        tyre: 'Tire',
        bowling: 'Bowling ball',
        steel: 'Steel bar',
      },
      views: { front: 'Front', side: 'Side', top: 'Top' },
      go: { ready: 'Start', running: 'Pause', paused: 'Resume', done: 'Again' },
      load: 'Motor load',
      peak: 'Peak',
      seconds: 's',
      doing: { ready: 'Standby', run: 'Running', trip: 'Overload!', reverse: 'Reversing', pause: 'Retrying', giveup: 'Giving up', shredded: 'Shredded', jammed: 'Jammed' },
      tryN: 'Try {n}/{max}',
      shredded: 'Shredded in {t} seconds.',
      jammed: 'It tried 3 times, could not bite, and gave up.',
      why: {
        watermelon: 'A watermelon is more than 90 % water and its flesh is soft, so the hooks pull it apart with almost no effort. What flies everywhere is juice.',
        coconut: 'The husk is a tough layer of fiber, much harder to bite than a watermelon, but the whole nut is small. A few bites crack it and the coconut water sprays out.',
        basketball: 'The air in a basketball is at a higher pressure than outside, so the first hook that punctures it sets off a bang. Once it is flat, the rubber shell tears into strips easily.',
        teddy: 'Plush and stuffing are soft and light, so the motor barely notices. The stuffing gets flung all over the hopper, though.',
        foam: 'A foam block is more than 90 % air, so it is the easiest thing here. The tiny beads are light and full of static, so they stick everywhere.',
        box: 'A cardboard box is hollow, so the hooks only have a few layers of board to tear. It gets squashed first, then ripped into strips.',
        bottle: 'An empty plastic bottle is thin, but with the cap on it still holds air, which goes off with a pop when it is squeezed. Then it tears into clear strips.',
        cans: 'The wall of an aluminum can is only about 0.1 mm thick, so it crushes and tears at once. Shredded aluminum is one of the most common things at a recycling plant.',
        glass: 'Glass is hard but brittle, so it breaks the moment a hook touches it. Plants rarely run glass through this kind of machine because it wears the blades down fast.',
        cds: 'A CD is a thin layer of brittle plastic and breaks into shiny flakes. Destroying discs and hard drives is a common job for shredders.',
        pencils: 'Pencils are wood around a core, and in a bundle the hooks have to cut many of them at once, so it takes more force than it looks.',
        keyboard: 'The case is hard plastic over a membrane and a circuit board. As soon as the case splits, the keycaps pop off one by one.',
        paper: 'One sheet tears easily, but 500 of them packed together behave like a block of wood: the hooks cut hundreds of layers at once.',
        ice: 'Ice is hard but brittle, so it breaks into chunks instead of being stretched and torn. The chips fly up higher than you would think.',
        plank: 'Wood fibers are tough, so the hooks chew it from one end. Lumber and pallets are everyday work for a twin-shaft shredder.',
        drive: 'A hard drive has an aluminum case with a steel motor and platters inside. Hard drive shredders are built just like this and leave pieces too small to read.',
        toycar: 'A die-cast car is zinc alloy a few millimeters thick. The motor slows down and drops in pitch, but this is still within what the machine can do.',
        tyre: 'Rubber stretches instead of snapping, so the first bite is too much and the motor overloads. The machine stops, reverses so the hooks can grab a new spot, and the second try gets through.',
        bowling: 'A bowling ball is round, hard and much bigger than the gap between the hooks, so they cannot get a grip and just keep knocking it up. Every knock sends the load up, and after 3 overloads the machine gives up. A bigger shredder can crack one.',
        steel: 'A solid steel bar does not tear. Breaking it takes far more force than this motor has, so it overloads, reverses and tries again until it stops for good. Plants cut steel short with a shear first.',
      },
      duelHint: 'Pick something to replace {side}',
      win: '{name} is harder to shred!',
      tie: 'It’s a tie!',
      toolName: 'Shredder challenge',
      askSingle: 'Can it shred a {name}?',
      askDuel: 'Which one is harder to shred?',
      hidden: '???',
      call: 'Guess first, then start it yourself',
    },
  },
  ja: {
    itemsAria: '粉砕機に入れるもの',
    stageAria: '二軸粉砕機の 3D シミュレーション',
    loading: '3D シミュレーションを読み込み中…',
    sound: '効果音',
    reset: '新しくする',
    slowMotion: 'スロー再生',
    view: '視点',
    modeAria: '入れ方',
    modes: { single: 'ふつう', duel: '対決' },
    swap: '変更',
    ask: '友だちに出題',
    askTitle: '友だちに予想してもらおう',
    askNote: '画像に結果は写りません。リンクを開くと同じものが入っていて、スタートを押すまで答えは分かりません。',
    share: 'シェア',
    saveImage: '画像を保存',
    copyLink: 'リンクをコピー',
    close: '閉じる',
    unsupported: 'このブラウザまたは端末では 3D シミュレーションを動かせません。パソコンか新しめのスマホで、省電力モードをオフにしてお試しください。',
    note: '画面は物理シミュレーションで、実際の実験ではありません。機械は中型の二軸破砕機で、負荷や砕けるかどうかは素材と大きさからの目安です。本物の破砕機の投入口には、絶対に手を入れないでください。',
    client: {
      items: {
        watermelon: 'スイカ',
        coconut: 'ココナッツ',
        basketball: 'バスケット​ボール',
        teddy: 'テディ​ベア',
        foam: '発泡​スチロール',
        box: '段ボール箱',
        bottle: 'ペット​ボトル',
        cans: 'アルミ缶',
        glass: 'ガラス瓶',
        cds: 'CD',
        pencils: '鉛筆',
        keyboard: 'キーボード',
        paper: 'コピー​用紙',
        ice: '氷',
        plank: '木の板',
        drive: 'ハード​ディスク',
        toycar: 'ミニカー',
        tyre: 'タイヤ',
        bowling: 'ボウリング​の球',
        steel: '鉄の棒',
      },
      views: { front: '正面', side: '横', top: '上から' },
      go: { ready: 'スタート', running: '一時停止', paused: '続ける', done: 'もう一度' },
      load: 'モーター負荷',
      peak: '最大',
      seconds: '秒',
      doing: { ready: '待機中', run: '運転中', trip: '過負荷！', reverse: '逆回転', pause: '再挑戦', giveup: 'あきらめ', shredded: '粉砕完了', jammed: '詰まった' },
      tryN: '{n}/{max} 回目',
      shredded: '{t} 秒で粉砕しました。',
      jammed: '3 回挑戦してもかみ込めず、機械があきらめました。',
      why: {
        watermelon: 'スイカは 9 割以上が水分で、果肉はやわらかいので、刃のフックが引っかけただけでばらばらになります。モーターはほとんど力を使いません。飛び散っているのは果汁です。',
        coconut: 'ココナッツの殻は硬くて丈夫な繊維の層で、スイカよりずっとかみにくいのですが、実が小さいので何度かかむと割れ、中のココナッツウォーターが噴き出します。',
        basketball: 'ボールの中の空気は外より圧力が高いので、フックが穴を開けた瞬間に「パン」と破裂します。しぼんだあとはゴムの皮だけなので、簡単に細く裂けます。',
        teddy: '布と綿はやわらかくて軽いので、モーターはほとんど負荷を感じません。ただ、綿は刃に振り回されて、あちこちに舞い上がります。',
        foam: '発泡スチロールは 9 割以上が空気なので、いちばん砕きやすいものです。細かい粒は軽くて静電気を帯び、あちこちにくっつきます。',
        box: '段ボール箱の中は空っぽなので、刃は数枚の板紙を裂くだけです。先に押しつぶされてから、細長く引き裂かれます。',
        bottle: '空のペットボトルは薄いのですが、ふたを閉めると中に空気が残り、つぶれた瞬間に「パン」と鳴ります。そのあとは透明な細長い切れ端になります。',
        cans: 'アルミ缶の胴は厚さ 0.1 mm ほどしかないので、すぐにつぶれて裂けます。細かくなったアルミは、リサイクル工場でいちばんよく見るものの一つです。',
        glass: 'ガラスは硬いけれどもろいので、フックが触れた瞬間に割れ、切る必要もありません。刃がすぐにすり減るので、工場ではふつうこの機械でガラスは砕きません。',
        cds: 'CD は薄くてもろいプラスチックなので、きらきら光る小さなかけらになります。ディスクやハードディスクの破壊は、破砕機のよくある仕事です。',
        pencils: '鉛筆は木で芯をくるんだもので、束になっていると何本も同時に切らなければならず、見た目より力が要ります。',
        keyboard: 'ケースは硬いプラスチックで、中は薄いシートと基板です。ケースが割れたとたん、キーキャップが次々に飛び出します。',
        paper: '1 枚なら簡単に裂けますが、500 枚を束ねると木の板のようなもので、刃は何百枚もの紙を一度に切ることになります。',
        ice: '氷は硬いけれどもろいので、引き伸ばされずにかたまりで割れます。砕けた氷は思ったより高く跳ね上がります。',
        plank: '木の繊維は丈夫なので、端から少しずつかみ砕いていきます。木材やパレットは、二軸破砕機が毎日相手にしているものです。',
        drive: 'ハードディスクはアルミのケースの中に、鋼のモーターとディスクが入っています。ハードディスク専用の破砕機もこのしくみで、データが読めない大きさまで砕きます。',
        toycar: 'ミニカーは厚さ数ミリの亜鉛合金でできています。モーターは目に見えて遅くなり、音も低くなりますが、まだこの機械で砕ける範囲です。',
        tyre: 'ゴムは引っぱられると伸びて、すぐには切れません。最初のひとかみで力が足りず、モーターが過負荷になります。機械は止まって逆回転し、フックが別の場所をかみ直すと、2 回目でかみ込みます。',
        bowling: 'ボウリングの球は丸くて硬く、フックのすき間よりずっと大きいので、引っかからずにはね上げられるばかりです。たたかれるたびに負荷が跳ね上がり、3 回目で機械はあきらめます。もっと大きな破砕機なら割れます。',
        steel: '中まで詰まった鉄の棒は裂けません。断ち切るにはこのモーターよりはるかに大きな力が要るので、過負荷、逆回転、再挑戦を 3 回くり返して止まります。工場では先にシャーで短く切ってから処理します。',
      },
      duelHint: '選んだものが {side} と入れ替わります',
      win: '{name}のほうが手ごわい！',
      tie: '引き分け！',
      toolName: '粉砕チャレンジ',
      askSingle: '{name}を粉砕機に入れると？',
      askDuel: '砕きにくいのはどっち？',
      hidden: '???',
      call: '予想してから、自分でスタート！',
    },
  },
});
