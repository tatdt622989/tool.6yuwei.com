// UI strings for the public Muse invite code library. Facts about Muse (6-character codes, up to 30
// uses, 1 billion tokens each, redeemed in Settings within 48 hours) follow the in-app invite
// screen in December 2026.
import { defineToolI18n } from '../../i18n/tool';

export interface Strings {
  addLabel: string;
  placeholder: string;
  add: string;
  addHint: string;
  libraryTitle: string;
  random: string;
  refresh: string;
  sharePage: string;
  warn: string;
  /** Passed to the client script. */
  client: {
    count: string;
    loading: string;
    empty: string;
    offline: string;
    invalid: string;
    created: string;
    bumped: string;
    already: string;
    tooFast: string;
    limited: string;
    full: string;
    copied: string;
    noneLeft: string;
    thanks: string;
    justNow: string;
    copies: string;
    copyLabel: string;
    copyButton: string;
    copiedButton: string;
    okTitle: string;
    deadTitle: string;
    shareTitle: string;
    shareText: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    addLabel: '分享你的 Muse 邀請碼',
    placeholder: '6 碼，例：A1B2C3',
    add: '分享',
    addHint: '在 Muse 的「邀請朋友」畫面最上面就是你的 6 碼邀請碼。只會公開邀請碼本身。',
    libraryTitle: 'Muse 邀請碼庫',
    random: '隨機複製一組',
    refresh: '重新整理',
    sharePage: '分享這個邀請碼庫',
    warn: '邀請碼不保證都還能用。本站不是 Meta 官方；邀請碼一律免費，只在 Muse App 或 muse.ai 裡輸入。',
    client: {
      count: '共 {n} 組可用',
      loading: '載入中…',
      empty: '邀請碼庫目前是空的，分享你的邀請碼來當第一個！',
      offline: '邀請碼庫暫時連不上，請稍後再試。',
      invalid: 'Muse 邀請碼是 6 個英文字母或數字，請再確認一次。',
      created: '分享成功！你的邀請碼已經放在邀請碼庫最上面。',
      bumped: '你的邀請碼已移回最上面。',
      already: '你的邀請碼已經在邀請碼庫裡了（6 小時內只能置頂一次）。',
      tooFast: '送出太快了，請再按一次。',
      limited: '分享次數太多了，請稍後再試。',
      full: '這組邀請碼已經被複製 30 次，也就是 Muse 的使用上限，所以不會再放進邀請碼庫。',
      copied: '已複製 {code}，到 Muse 的「設定」兌換',
      noneLeft: '每一組你都試過了，按「重新整理」看看有沒有新的。',
      thanks: '謝謝回報！',
      justNow: '剛剛',
      copies: '複製 {n} 次',
      copyLabel: '複製邀請碼 {code}',
      copyButton: '點我複製',
      copiedButton: '已複製',
      okTitle: '能用',
      deadTitle: '已用完或無效',
      shareTitle: 'Muse 邀請碼庫',
      shareText: '一堆 Muse 邀請碼，點一下就複製，雙方各拿 10 億 Muse 代幣',
    },
  },
  en: {
    addLabel: 'Share your Muse invite code',
    placeholder: '6 characters, e.g. A1B2C3',
    add: 'Share',
    addHint: 'Your 6-character code is at the top of the Invite friends screen in Muse. Only the code is made public.',
    libraryTitle: 'Muse invite code library',
    random: 'Copy a random code',
    refresh: 'Refresh',
    sharePage: 'Share this library',
    warn: 'Some codes may be used up. This site is not affiliated with Meta. Invite codes are free: enter them only in the Muse app or on muse.ai.',
    client: {
      count: '{n} codes available',
      loading: 'Loading…',
      empty: 'The library is empty right now. Share your code and be the first!',
      offline: 'Could not reach the library. Please try again in a moment.',
      invalid: 'A Muse invite code is 6 letters or digits. Please check it again.',
      created: 'Shared! Your code is now at the top of the library.',
      bumped: 'Your code is back at the top.',
      already: 'Your code is already in the library (it can move back to the top once every 6 hours).',
      tooFast: 'That was too fast. Please press Share again.',
      limited: 'Too many shares from your network. Please try again later.',
      full: 'This code has already been copied 30 times, the most Muse allows, so it stays out of the library.',
      copied: 'Copied {code}. Redeem it in Muse Settings',
      noneLeft: 'You have tried every code. Press Refresh to look for new ones.',
      thanks: 'Thanks for reporting!',
      justNow: 'just now',
      copies: 'copied {n}×',
      copyLabel: 'Copy invite code {code}',
      copyButton: 'Copy',
      copiedButton: 'Copied',
      okTitle: 'It worked',
      deadTitle: 'Used up or invalid',
      shareTitle: 'Muse invite code library',
      shareText: 'Free Muse invite codes, one tap to copy: you both get 1 billion Muse tokens',
    },
  },
  ja: {
    addLabel: '自分の Muse 招待コードをシェア',
    placeholder: '6 文字（例：A1B2C3）',
    add: 'シェア',
    addHint: 'Muse の招待画面のいちばん上に表示される 6 文字があなたのコードです。公開されるのはコードだけです。',
    libraryTitle: 'Muse 招待コード一覧',
    random: 'ランダムに 1 つコピー',
    refresh: '更新',
    sharePage: 'この一覧をシェア',
    warn: '使い切りのコードもあります。当サイトは Meta の公式サイトではありません。招待コードは無料です。入力は Muse アプリか muse.ai の中だけで。',
    client: {
      count: '利用できるコード {n} 件',
      loading: '読み込み中…',
      empty: '一覧はまだ空です。最初の 1 件をシェアしませんか？',
      offline: '一覧に接続できません。しばらくしてからもう一度お試しください。',
      invalid: 'Muse の招待コードは英数字 6 文字です。もう一度ご確認ください。',
      created: 'シェアしました！あなたのコードは一覧のいちばん上にあります。',
      bumped: 'あなたのコードを一番上に戻しました。',
      already: 'あなたのコードはすでに一覧にあります（一番上に戻せるのは 6 時間に 1 回です）。',
      tooFast: '送信が早すぎました。もう一度「シェア」を押してください。',
      limited: 'シェアの回数が多すぎます。しばらくしてからお試しください。',
      full: 'このコードはすでに 30 回コピーされていて、Muse の上限に達しているため、一覧には載せません。',
      copied: '{code} をコピーしました。Muse の［設定］で入力',
      noneLeft: 'すべてのコードを試しました。「更新」で新しいコードを探してください。',
      thanks: '報告ありがとうございます！',
      justNow: 'たった今',
      copies: '{n} 回コピー',
      copyLabel: '招待コード {code} をコピー',
      copyButton: 'コピー',
      copiedButton: 'コピー済み',
      okTitle: '使えた',
      deadTitle: '使い切り・無効',
      shareTitle: 'Muse 招待コード一覧',
      shareText: 'Muse の招待コードがワンタップでコピーできる一覧。お互いに 10 億トークン',
    },
  },
  es: {
    addLabel: 'Comparte tu código de invitación de Muse',
    placeholder: '6 caracteres, ej.: A1B2C3',
    add: 'Compartir',
    addHint: 'Tu código de 6 caracteres aparece arriba de todo en la pantalla para invitar amigos de Muse. Solo se publica el código.',
    libraryTitle: 'Códigos de invitación de Muse',
    random: 'Copiar uno al azar',
    refresh: 'Actualizar',
    sharePage: 'Compartir esta lista',
    warn: 'Puede que algunos códigos ya estén agotados. Este sitio no tiene relación con Meta. Los códigos de invitación son gratis: ingrésalos solo en la app de Muse o en muse.ai.',
    client: {
      count: 'Códigos disponibles: {n}',
      loading: 'Cargando…',
      empty: 'La lista está vacía por ahora. ¡Comparte tu código y sé el primero!',
      offline: 'No se pudo cargar la lista. Inténtalo de nuevo en un momento.',
      invalid: 'Un código de invitación de Muse tiene 6 letras o números. Revísalo otra vez.',
      created: '¡Listo! Tu código ya está arriba de todo en la lista.',
      bumped: 'Tu código volvió arriba de todo.',
      already: 'Tu código ya está en la lista (puede volver arriba una vez cada 6 horas).',
      tooFast: 'Fue demasiado rápido. Toca Compartir otra vez.',
      limited: 'Demasiados envíos desde tu red. Inténtalo más tarde.',
      full: 'Este código ya se copió 30 veces, el máximo que permite Muse, así que no se agrega a la lista.',
      copied: 'Copiaste {code}. Canjéalo en la configuración de Muse',
      noneLeft: 'Ya probaste todos los códigos. Toca Actualizar para buscar nuevos.',
      thanks: '¡Gracias por avisar!',
      justNow: 'hace un momento',
      copies: 'copiado {n}×',
      copyLabel: 'Copiar el código de invitación {code}',
      copyButton: 'Copiar',
      copiedButton: 'Copiado',
      okTitle: 'Funcionó',
      deadTitle: 'Agotado o no válido',
      shareTitle: 'Códigos de invitación de Muse',
      shareText: 'Códigos de invitación de Muse gratis, se copian con un toque: los dos reciben mil millones de tokens de Muse',
    },
  },
});
