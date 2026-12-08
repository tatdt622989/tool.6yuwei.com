import { defineToolI18n } from '../../i18n/tool';
import type { Gear, Kind, Shake, Strength } from './logic';
import type { SiteId } from './sites';

type Side = 'left' | 'mid' | 'right';

export interface Strings {
  sitesAria: string;
  stageAria: string;
  gearAria: string;
  loading: string;
  sound: string;
  unsupported: string;
  left: string;
  undo: string;
  stop: string;
  next: string;
  reset: string;
  /** Button that shows the design behind a friend's link. */
  peek: string;
  note: string;
  client: {
    /** Building buttons, six across on a phone, so a few letters each. */
    sites: Record<SiteId, string>;
    /** The same in a sentence, for the message to a friend. */
    titles: Record<SiteId, string>;
    /** What is odd about each building, said before its first run. */
    traits: Record<SiteId, string>;
    pickShake: string;
    gear: Record<keyof Gear, string>;
    /** Shaking levels: short for the display, and in a sentence. English has no scale of its own for these, so it counts 1 to 6. */
    levels: Record<Strength, string>;
    atLevel: Record<Strength, string>;
    shakes: Record<Shake, string>;
    /** Small print on the two start buttons. */
    how: Record<Shake, string>;
    /** The other quake, offered after a run. */
    others: Record<Shake, string>;
    /** Small print once this design has been through it. */
    stood: string;
    held: string;
    fellAtOnce: string;
    level: string;
    best: string;
    friend: string;
    /** What a design cost, as used in the sentences below. {n} is in dollars. */
    paid: string;
    paidNone: string;
    /** On the buttons after a run. */
    fix: string;
    change: string;
    dare: string;
    dareBack: string;
    copied: string;
    idle: string;
    watch: string;
    /** After picking the first dot. {long} is the price of a long bar. */
    secondDot: string;
    /** Too dear: {name} costs {n}. */
    noMoneyBar: string;
    noMoneyGear: string;
    /** The result over the picture. {level} is one of atLevel. */
    down: { building: string; bridge: string };
    heldTo: string;
    heldNone: string;
    stoodOne: Record<Shake, string>;
    passed: string;
    won: string;
    tie: string;
    dearer: string;
    /** And below it. {me} and {friend} are what each paid. */
    otherToo: Record<Shake, string>;
    /** Stood this one, fell in the other. */
    onlyThis: Record<Shake, string>;
    /** Which bar broke first, by {part}, and what to do about it. */
    broke: string;
    tooWeak: string;
    addOne: string;
    allDone: string;
    youPaid: string;
    bothPaid: string;
    tease: { pads: string; ball: string; bars: string };
    cannotBeat: string;
    dareNow: string;
    cheaper: string;
    /** A friend's link. {friend} is what they paid, {n} the same in dollars. */
    fromFriend: string;
    beat: string;
    match: string;
    badLink: string;
    lookingAt: string;
    friendHeld: string;
    friendHeldYouBeat: string;
    /** The message that goes with the link. {name} is one of titles. */
    message: string;
    /** "the left column on floor 1" */
    kinds: Record<Kind | 'pier', string>;
    sides: Record<Side, string>;
    part: string;
    partBridge: string;
    partHouses: string;
    partWater: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    sitesAria: '選一個來搖',
    stageAria: '震動台上的建築',
    gearAria: '裝備',
    loading: '載入 3D 模型中',
    sound: '聲音',
    unsupported: '這個瀏覽器或裝置無法顯示 3D 畫面。請換用電腦或較新的手機，並確認沒有開啟省電模式。',
    left: '剩下',
    undo: '上一步',
    stop: '停下來',
    next: '下一個',
    reset: '重來',
    peek: '看朋友的',
    note: '簡化的模型，只能用來玩，不能判斷真的房子安不安全。',
    client: {
      sites: { shop: '店面屋', bridge: '山谷橋', pyramid: '倒金字塔', neighbors: '隔壁棟', tower: '細長樓', water: '水塔' },
      titles: { shop: '「店面屋」', bridge: '「山谷橋」', pyramid: '「倒金字塔」', neighbors: '「隔壁棟」', tower: '「細長樓」', water: '「水塔」' },
      traits: {
        shop: '一樓是店面，只有兩排柱子。',
        bridge: '三根橋墩，長短都不一樣。',
        pyramid: '越往上越大，腳只有一點點。',
        neighbors: '兩棟都很瘦，又靠得很近。',
        tower: '五層樓，只有兩格寬。',
        water: '最重的水都在最上面。',
      },
      pickShake: '選一種搖法看看。',
      gear: { pads: '隔震墊', ball: '大鐵球' },
      levels: { '4': '4 級', '5-': '5 弱', '5+': '5 強', '6-': '6 弱', '6+': '6 強', '7': '7 級' },
      atLevel: { '4': '4 級', '5-': '5 弱', '5+': '5 強', '6-': '6 弱', '6+': '6 強', '7': '7 級' },
      shakes: { slow: '慢搖', fast: '快搖' },
      how: { slow: '大幅擺', fast: '小幅抖' },
      others: { slow: '換慢搖', fast: '換快搖' },
      stood: '✓ 沒倒',
      held: '撐過 {level}',
      fellAtOnce: '馬上倒',
      level: '震度',
      best: '最省',
      friend: '朋友',
      paid: '花 ${n}',
      paidNone: '沒花錢',
      fix: '回去補強',
      change: '回去改',
      dare: '挑戰朋友',
      dareBack: '挑戰回去',
      copied: '已複製連結',
      idle: '點兩個圓點接一根，點鋼條就拆掉。',
      watch: '顏色越紅，那根越吃力。',
      secondDot: '再點一個藍色圓點。短的 $100，斜的 $140，長的 ${long}。',
      noMoneyBar: '這根要 ${n}，預算不夠。先拆掉別的。',
      noMoneyGear: '{name}要 ${n}，預算不夠。先拆掉別的。',
      down: { building: '倒了！', bridge: '橋垮了！' },
      heldTo: '{down}撐過 {level}',
      heldNone: '{down}連 4 級都沒撐過',
      stoodOne: { slow: '慢搖 7 級也沒倒', fast: '快搖 7 級也沒倒' },
      passed: '過關！兩種都沒倒',
      won: '贏了！比朋友省 ${n}',
      tie: '平手！跟朋友一樣省',
      dearer: '過關！但朋友省 ${n}',
      otherToo: { slow: '慢搖也沒倒，才算過關。', fast: '快搖也沒倒，才算過關。' },
      onlyThis: { slow: '同一棟，慢搖沒倒，快搖卻倒了。', fast: '同一棟，快搖沒倒，慢搖卻倒了。' },
      broke: '最先斷的是{part}。',
      tooWeak: '連自己的重量都撐不住。',
      addOne: '點兩個圓點，在閃爍的地方補一根。',
      allDone: '全部過關！',
      youPaid: '你{me}。',
      bothPaid: '你{me}，朋友{friend}。',
      tease: { pads: '不裝隔震墊也能過嗎？', ball: '不吊鐵球也能過嗎？', bars: '能更省嗎？' },
      cannotBeat: '不能再省了！',
      dareNow: '換你挑戰回去！',
      cheaper: '能再省一點嗎？',
      fromFriend: '朋友{friend}，就讓它撐過 7 級地震。',
      beat: '你能更省嗎？',
      match: '你做得到嗎？',
      badLink: '這個挑戰連結不完整。先自己玩玩看吧！',
      lookingAt: '這是朋友的蓋法。按「上一步」回到你的。',
      friendHeld: '朋友的真的撐得住。換你了，能更省嗎？',
      friendHeldYouBeat: '朋友的也撐得住，但你更省。',
      message: '我{me}，就讓{name}撐過 7 級地震。',
      kinds: { column: '柱子', pier: '橋墩', beam: '橫樑', brace: '斜撐' },
      sides: { left: '左邊', mid: '中間', right: '右邊' },
      part: ' {floor} 樓{side}的{kind}',
      partBridge: '{side}的{kind}',
      partHouses: '{side}那棟 {floor} 樓的{kind}',
      partWater: '第 {floor} 層{side}的{kind}',
    },
  },
  en: {
    sitesAria: 'Pick something to shake',
    stageAria: 'A building on a shaking table',
    gearAria: 'Gear',
    loading: 'Loading the 3D model',
    sound: 'Sound',
    unsupported: 'This browser or device cannot show the 3D view. Try a computer or a newer phone, with power saving off.',
    left: 'Left',
    undo: 'Undo',
    stop: 'Stop',
    next: 'Next one',
    reset: 'Reset',
    peek: 'See theirs',
    note: 'A simplified model, just for fun. It cannot tell you whether a real building is safe.',
    client: {
      sites: { shop: 'Shop', bridge: 'Bridge', pyramid: 'Pyramid', neighbors: 'Houses', tower: 'Tower', water: 'Tank' },
      titles: { shop: 'the corner shop', bridge: 'the valley bridge', pyramid: 'the upside-down pyramid', neighbors: 'the two skinny houses', tower: 'the skinny tower', water: 'the water tower' },
      traits: {
        shop: 'The shop downstairs has only two rows of columns.',
        bridge: 'Three piers, all different heights.',
        pyramid: 'It gets wider as it goes up, on one tiny foot.',
        neighbors: 'Two skinny houses, standing very close.',
        tower: 'Five floors tall, two bays wide.',
        water: 'All the heavy water is at the very top.',
      },
      pickShake: ' Pick a quake to try.',
      gear: { pads: 'Slide pads', ball: 'Big ball' },
      levels: { '4': 'Lv 1', '5-': 'Lv 2', '5+': 'Lv 3', '6-': 'Lv 4', '6+': 'Lv 5', '7': 'Lv 6' },
      atLevel: { '4': 'level 1', '5-': 'level 2', '5+': 'level 3', '6-': 'level 4', '6+': 'level 5', '7': 'level 6' },
      shakes: { slow: 'Slow', fast: 'Fast' },
      how: { slow: 'Wide sway', fast: 'Short jolts' },
      others: { slow: 'Try slow', fast: 'Try fast' },
      stood: '✓ Stood',
      held: 'Held {level}',
      fellAtOnce: 'Fell at once',
      level: 'Level',
      best: 'Best',
      friend: 'Friend',
      paid: 'spent ${n}',
      paidNone: 'spent $0',
      fix: 'Fix it',
      change: 'Change it',
      dare: 'Dare a friend',
      dareBack: 'Dare them',
      copied: 'Link copied',
      idle: 'Tap two dots to add a bar. Tap a bar to remove it.',
      watch: 'The redder a bar, the harder it is working.',
      secondDot: 'Now tap a blue dot. Short bars cost $100, diagonals $140, long ones ${long}.',
      noMoneyBar: 'That bar costs ${n} and you don’t have enough. Remove something first.',
      noMoneyGear: '{name}: ${n}. You don’t have enough. Remove something first.',
      down: { building: 'It fell!', bridge: 'The bridge fell!' },
      heldTo: '{down} Held to {level}',
      heldNone: '{down} Not even level 1',
      stoodOne: { slow: 'It stood the slow quake!', fast: 'It stood the fast quake!' },
      passed: 'You did it! It stood both',
      won: 'You win by ${n}!',
      tie: 'A tie! Same price',
      dearer: 'It stood! Friend paid ${n} less',
      otherToo: { slow: 'Now it has to stand the slow one too.', fast: 'Now it has to stand the fast one too.' },
      onlyThis: { slow: 'It stood the slow quake, but not the fast one.', fast: 'It stood the fast quake, but not the slow one.' },
      broke: 'First to break: {part}.',
      tooWeak: 'It can’t even hold up its own weight.',
      addOne: ' Tap two dots to add a bar where it blinks.',
      allDone: 'All six done! ',
      youPaid: 'You {me}.',
      bothPaid: 'You {me}, your friend {friend}.',
      tease: { pads: ' Can you do it without the pads?', ball: ' Can you do it without the ball?', bars: ' Can you do it for less?' },
      cannotBeat: ' Nobody can beat that!',
      dareNow: ' Dare them back!',
      cheaper: ' Can you do it for less?',
      fromFriend: 'Your friend survived level 6 for ${n}.',
      beat: 'Can you do it for less?',
      match: 'Can you do it too?',
      badLink: 'This dare link is incomplete. Have a go on your own first!',
      lookingAt: 'This is your friend’s design. Press “Undo” to go back to yours.',
      friendHeld: 'Your friend’s design really holds. Your turn: can you do it for less?',
      friendHeldYouBeat: 'Your friend’s design holds too, but yours is cheaper.',
      message: 'I {me} and {name} stood the strongest quake.',
      kinds: { column: 'column', pier: 'pier', beam: 'beam', brace: 'brace' },
      sides: { left: 'left', mid: 'middle', right: 'right' },
      part: 'the {side} {kind} on floor {floor}',
      partBridge: 'the {side} {kind}',
      partHouses: 'a {kind} on floor {floor} of the {side} house',
      partWater: 'the {side} {kind} on tier {floor}',
    },
  },
  ja: {
    sitesAria: '揺らすものを選ぶ',
    stageAria: '振動台にのった建物',
    gearAria: '装備',
    loading: '3D モデルを読み込み中',
    sound: '音',
    unsupported: 'このブラウザや端末では 3D を表示できません。パソコンか新しめのスマホで、省電力モードを切ってお試しください。',
    left: '残り',
    undo: '戻す',
    stop: '止める',
    next: '次へ',
    reset: '最初から',
    peek: '答えを見る',
    note: '簡単にしたモデルのゲームです。本物の建物が安全かどうかは分かりません。',
    client: {
      sites: { shop: '店舗', bridge: '谷の橋', pyramid: '逆三角', neighbors: 'お隣さん', tower: '細長ビル', water: '給水塔' },
      titles: { shop: '「1階がお店のビル」', bridge: '「谷の橋」', pyramid: '「逆ピラミッド」', neighbors: '「お隣さん」', tower: '「細長ビル」', water: '「給水塔」' },
      traits: {
        shop: '1階はお店で、柱が2列しかありません。',
        bridge: '3本の橋脚は、長さがバラバラです。',
        pyramid: '上ほど大きく、足元はほんの少し。',
        neighbors: 'どちらも細くて、すぐ隣どうしです。',
        tower: '5階建てなのに、幅は2マスだけ。',
        water: '重たい水が、いちばん上にあります。',
      },
      pickShake: '\nどちらかの揺れを試してみよう。',
      gear: { pads: '免震装置', ball: '大鉄球' },
      levels: { '4': '4', '5-': '5弱', '5+': '5強', '6-': '6弱', '6+': '6強', '7': '7' },
      atLevel: { '4': '震度4', '5-': '震度5弱', '5+': '震度5強', '6-': '震度6弱', '6+': '震度6強', '7': '震度7' },
      shakes: { slow: 'ゆらゆら', fast: 'ガタガタ' },
      how: { slow: '大きな揺れ', fast: '小刻みな揺れ' },
      others: { slow: 'ゆらゆらも', fast: 'ガタガタも' },
      stood: '✓ 耐えた',
      held: '{level}までOK',
      fellAtOnce: 'すぐ倒れた',
      level: '震度',
      best: '最安',
      friend: '友だち',
      paid: '${n}',
      paidNone: '$0',
      fix: '補強する',
      change: '改良する',
      dare: '友だちに挑戦',
      dareBack: '挑戦し返す',
      copied: 'コピーしました',
      idle: '丸を2つ押すと棒がつき、棒を押すと外れます。',
      watch: '赤い棒ほど、無理をしています。',
      secondDot: '次に青い丸を押します。\n短い$100、斜め$140、長い${long}。',
      noMoneyBar: 'この棒は${n}。お金が足りません。\n先に何か外してください。',
      noMoneyGear: '{name}は${n}。お金が足りません。\n先に何か外してください。',
      down: { building: '倒れた！', bridge: '橋が落ちた！' },
      heldTo: '{down}記録 {level}',
      heldNone: '{down}震度4も無理だった',
      stoodOne: { slow: 'ゆらゆらは震度7もOK', fast: 'ガタガタは震度7もOK' },
      passed: 'クリア！両方に耐えた',
      won: '勝ち！${n}安い',
      tie: '引き分け！同じ金額',
      dearer: 'クリア！でも${n}高い',
      otherToo: { slow: 'ゆらゆらにも耐えたらクリアです。', fast: 'ガタガタにも耐えたらクリアです。' },
      onlyThis: { slow: 'ゆらゆらはOK、ガタガタで倒れました。', fast: 'ガタガタはOK、ゆらゆらで倒れました。' },
      broke: '最初に折れたのは、{part}です。',
      tooWeak: '自分の重さも支えられません。',
      addOne: '\n丸を2つ押して、光っている所を補強しよう。',
      allDone: '全部クリア！',
      youPaid: '使ったのは{me}。',
      bothPaid: 'あなた{me}、友だち{friend}。',
      tease: { pads: '免震装置なしでもいける？', ball: '鉄球なしでもいける？', bars: 'もっと安くできる？' },
      cannotBeat: 'これ以上は安くできません！',
      dareNow: '挑戦し返そう！',
      cheaper: 'もっと安くできる？',
      fromFriend: '友だちは{friend}で震度7に耐えました。',
      beat: 'もっと安くできる？',
      match: 'あなたもできる？',
      badLink: 'リンクが途中で切れているようです。\nまずは自分で遊んでみてください。',
      lookingAt: 'これは友だちの建て方です。\n「戻す」で自分のに戻ります。',
      friendHeld: '友だちの建て方は、本当に耐えました。\nもっと安くできる？',
      friendHeldYouBeat: '友だちのも耐えました。でも、あなたの方が安い！',
      message: '{name}を{me}で震度7に耐えさせたよ。',
      kinds: { column: '柱', pier: '橋脚', beam: '梁', brace: '筋交い' },
      sides: { left: '左', mid: '真ん中', right: '右' },
      part: '{floor}階の{side}の{kind}',
      partBridge: '{side}の{kind}',
      partHouses: '{side}の家の{floor}階の{kind}',
      partWater: '{floor}段目の{side}の{kind}',
    },
  },
});
