// UI strings for the public Muse invite code library. Facts about Muse (6-character codes, 1 billion
// tokens each, redeemed in Settings within 48 hours) follow the in-app invite screen in December 2026.
//
// Checked on 2026-12-24:
// - Redeem in Settings within 48 hours of joining: https://x.com/Muse/status/2100268559100215639
// - Uses per code are not settled, so no number is given as the limit. @Muse says up to 20 friends per person
//   (https://www.threads.com/@muse/post/DdWxpRWEQtr); replies by @meta.ai say 30 uses per code
//   (https://www.threads.com/@meta.ai/post/DdiiK8Jjo6h/).
// - Names of the redeem entry other than "Redeem invite code": https://maihao.ai/en/blog/muse-invite-code and
//   https://www.threads.com/@meta.ai/post/DeN3PwWghOj/
// - No official page was found for redeeming on the web, for how long "too many attempts" lasts, or for redeeming
//   after the 48 hours. These stay "unknown" or "reports differ" until there is one.
import { defineToolI18n } from '../../i18n/tool';
import type { Reason } from './logic';

/** One case under "Not working?": what it means, then what to do. */
export interface Fix {
  label: string;
  verdict: string;
  step: string;
  note?: string;
}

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
  /** "Not working?" under each code. */
  fix: {
    ask: string;
    close: string;
    back: string;
    next: string;
    copyNext: string;
    reasons: Record<Reason, Fix>;
    /** Where the redeem entry is, shown for the reason `where`. */
    places: { name: string; text: string }[];
    notHere: string;
  };
  /** Passed to the client script. */
  client: {
    help: string;
    helpTitle: string;
    noNext: string;
    pasteIt: string;
    copyFailed: string;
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
    fix: {
      ask: '你遇到哪一種情況？',
      close: '收起',
      back: '改選其他情況',
      next: '下一步',
      copyNext: '複製下一組碼',
      reasons: {
        full: {
          label: '名額已滿',
          verdict: '這組可能已經用完了，換一組還有機會。',
          step: '複製下一組碼，回 Muse 再試一次。',
        },
        redeemed: {
          label: '我的帳號已經兌換過',
          verdict: '一個帳號只能兌換一次，換其他碼也不能解決。',
          step: '打開 Muse App，看額外的代幣有沒有進來。入帳可能會慢一點。',
          note: '如果訊息說的是這組碼已經用完，換一組還有機會：',
        },
        where: {
          label: '找不到輸入的地方',
          verdict: '輸入的地方在 Muse 的「設定」裡。',
          step: '照上面的位置找。還是沒有的話，可能是下面兩種情況：',
        },
        expired: {
          label: '註冊超過 48 小時',
          verdict: '已經過了兌換期限，換其他碼也不能解決。',
          step: '打開 App 的「設定」，看兌換的欄位還在不在。不在了，就不用再找別的碼。',
          note: '過期還能不能補領？說法不一，以 App 邀請頁為準（2026-12-24 查證）。',
        },
        blocked: {
          label: '試太多次被擋',
          verdict: '先停下來，換別的碼也不要再試。',
          step: '照 App 顯示的冷卻提示等，提示消失後再試一次。',
          note: '要等多久：未知，查不到官方說明（2026-12-24 查證）。48 小時的期限可能還在算，先記下你的註冊時間。',
        },
      },
      places: [
        {
          name: '手機 App',
          text: 'Settings → Redeem invite code。名稱和位置會因版本、語言而不同：有的要先點 General（一般），有的叫 Redeem token、Redeem referral code 或「兌換推介代碼」。',
        },
        { name: '網頁版', text: '未知。查不到官方公布的網頁版入口（2026-12-24 查證），請以 App 為準。' },
      ],
      notHere: '邀請面板是分享自己的碼，不是輸入處。',
    },
    client: {
      help: '換不了？',
      helpTitle: '{code} 換不了？',
      noNext: '目前沒有下一組。收起後按「重新整理」，看看有沒有新的。',
      pasteIt: '到 Muse 的「設定」貼上兌換',
      copyFailed: '瀏覽器擋住了複製，請自己選取上面這組碼。',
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
      full: '這組邀請碼在這裡已經被複製 30 次，可能已經用完，所以不會再放進邀請碼庫。',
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
    fix: {
      ask: 'What happened?',
      close: 'Close',
      back: 'Pick something else',
      next: 'What to do',
      copyNext: 'Copy the next code',
      reasons: {
        full: {
          label: 'The code is used up',
          verdict: 'This code may have run out of uses. Another one could still work.',
          step: 'Copy the next code and try it in Muse.',
        },
        redeemed: {
          label: 'My account already redeemed a code',
          verdict: 'An account can redeem only one code, so a different code won’t fix this.',
          step: 'Open the Muse app and check whether your extra tokens are there. They can take a little while to show up.',
          note: 'If the message says the code itself has been used up, another one could still work:',
        },
        where: {
          label: 'I can’t find where to enter it',
          verdict: 'You enter it in Settings in Muse.',
          step: 'Look in the places above. If it isn’t there, it may be one of these:',
        },
        expired: {
          label: 'I signed up more than 48 hours ago',
          verdict: 'The time to redeem has passed, so a different code won’t fix this.',
          step: 'Open Settings in the app and see if the redeem option is still there. If it’s gone, you can stop looking for codes.',
          note: 'Can you still claim it late? Reports differ, so go by the invite screen in the app (checked 2026-12-24).',
        },
        blocked: {
          label: 'Too many attempts',
          verdict: 'Stop trying for now, even with other codes.',
          step: 'Wait as long as the message in the app tells you to, then try once more after it goes away.',
          note: 'How long it lasts: unknown. We found no official answer (checked 2026-12-24). Your 48 hours may still be running, so write down when you signed up.',
        },
      },
      places: [
        {
          name: 'Mobile app',
          text: 'Settings → Redeem invite code. It varies by version and language: it may be under General, or be called Redeem token or Redeem referral code.',
        },
        { name: 'Web', text: 'Unknown. We found no official instructions for redeeming on the web (checked 2026-12-24), so go by the app.' },
      ],
      notHere: 'The invite screen is for sharing your own code. It isn’t where you enter one.',
    },
    client: {
      help: 'Not working?',
      helpTitle: '{code} not working?',
      noNext: 'There is no other code right now. Close this and press Refresh to look for new ones.',
      pasteIt: 'Now paste it in Muse Settings',
      copyFailed: 'Your browser blocked copying. Select the code above yourself.',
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
      full: 'This code has already been copied 30 times here and may be used up, so it stays out of the library.',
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
    fix: {
      ask: 'どの状況ですか？',
      close: '閉じる',
      back: 'ほかの状況を選ぶ',
      next: '次にすること',
      copyNext: '次のコードをコピー',
      reasons: {
        full: {
          label: 'コードが上限に達している',
          verdict: 'このコードは使い切られた可能性があります。別のコードなら使えるかもしれません。',
          step: '次のコードをコピーして、Muse でもう一度試してください。',
        },
        redeemed: {
          label: '自分のアカウントで引き換え済み',
          verdict: '引き換えは 1 アカウントにつき 1 回だけなので、別のコードに替えても解決しません。',
          step: 'Muse アプリを開いて、追加のトークンが入っているか確認してください。反映まで少し時間がかかることがあります。',
          note: 'コードのほうが使い切られたという表示なら、別のコードで引き換えられるかもしれません。',
        },
        where: {
          label: '入力する場所が見つからない',
          verdict: '入力する場所は Muse の［設定］の中です。',
          step: '上の場所を確認してください。それでもなければ、次のどちらかかもしれません。',
        },
        expired: {
          label: '登録から 48 時間を過ぎた',
          verdict: '引き換えの期限を過ぎているので、別のコードに替えても解決しません。',
          step: 'アプリの［設定］を開いて、入力欄がまだあるか確認してください。なければ、ほかのコードを探す必要はありません。',
          note: '期限後でも受け取れる？ 情報が分かれているので、アプリの招待画面の表示に従ってください（2026-12-24 確認）。',
        },
        blocked: {
          label: '何度も試して制限された',
          verdict: 'いったん止めてください。別のコードでも試さないでください。',
          step: 'アプリの表示に従って待ち、表示が消えてからもう一度だけ試してください。',
          note: '待ち時間は不明です。公式の説明は見つかりませんでした（2026-12-24 確認）。待つ間も 48 時間の期限は進んでいるかもしれないので、登録した時刻を控えておいてください。',
        },
      },
      places: [
        {
          name: 'スマホアプリ',
          text: 'Settings → Redeem invite code。バージョンや言語によって、General（一般）の中にあったり、Redeem token や Redeem referral code という名前だったりします。',
        },
        { name: 'Web 版', text: '不明です。Web 版での入力場所について、公式の案内は見つかりませんでした（2026-12-24 確認）。アプリの表示に従ってください。' },
      ],
      notHere: '招待画面は自分のコードをシェアするところで、入力する場所ではありません。',
    },
    client: {
      help: '使えない？',
      helpTitle: '{code} が使えない？',
      noNext: '今はほかのコードがありません。この画面を閉じて「更新」を押し、新しいコードを探してください。',
      pasteIt: 'Muse の［設定］で貼り付けて入力',
      copyFailed: 'ブラウザにコピーを止められました。上のコードを選択してコピーしてください。',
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
      full: 'このコードはここですでに 30 回コピーされていて、使い切られた可能性があるため、一覧には載せません。',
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
    fix: {
      ask: '¿Qué te pasó?',
      close: 'Cerrar',
      back: 'Elegir otra opción',
      next: 'Qué hacer',
      copyNext: 'Copiar el siguiente código',
      reasons: {
        full: {
          label: 'El código está agotado',
          verdict: 'Puede que este código ya no tenga usos. Otro todavía podría funcionar.',
          step: 'Copia el siguiente código y pruébalo en Muse.',
        },
        redeemed: {
          label: 'Mi cuenta ya canjeó un código',
          verdict: 'Cada cuenta puede canjear un solo código, así que probar con otro no lo resuelve.',
          step: 'Abre la app de Muse y revisa si ya tienes los tokens extra. Pueden tardar un poco en aparecer.',
          note: 'Si el mensaje dice que el código ya no tiene usos, otro todavía podría funcionar:',
        },
        where: {
          label: 'No encuentro dónde ingresarlo',
          verdict: 'Se ingresa en la Configuración de Muse.',
          step: 'Busca en los lugares de arriba. Si no aparece, puede ser una de estas dos cosas:',
        },
        expired: {
          label: 'Me registré hace más de 48 horas',
          verdict: 'Ya pasó el plazo para canjear, así que probar con otro código no lo resuelve.',
          step: 'Abre la Configuración de la app y mira si todavía está la opción de canjear. Si ya no está, no hace falta que busques más códigos.',
          note: '¿Se puede canjear después del plazo? Las fuentes no coinciden: guíate por la pantalla de invitación de la app (consultado el 2026-12-24).',
        },
        blocked: {
          label: 'Me bloqueó por demasiados intentos',
          verdict: 'No sigas intentando por ahora, tampoco con otros códigos.',
          step: 'Espera lo que indique la app y, cuando desaparezca el aviso, prueba una vez más.',
          note: 'No se sabe cuánto dura: no encontramos información oficial (consultado el 2026-12-24). El plazo de 48 horas puede seguir corriendo, así que anota cuándo te registraste.',
        },
      },
      places: [
        {
          name: 'App del celular',
          text: 'Settings → Redeem invite code (Configuración → Canjear código de invitación). Cambia según la versión y el idioma: puede estar dentro de General o llamarse Redeem token o Redeem referral code.',
        },
        { name: 'Versión web', text: 'No se sabe. No encontramos instrucciones oficiales para canjear en la web (consultado el 2026-12-24), así que guíate por la app.' },
      ],
      notHere: 'La pantalla para invitar amigos es para compartir tu propio código, no para ingresar uno.',
    },
    client: {
      help: '¿No funciona?',
      helpTitle: '¿{code} no funciona?',
      noNext: 'Por ahora no hay otro código. Cierra esto y toca Actualizar para buscar nuevos.',
      pasteIt: 'Pégalo en la Configuración de Muse',
      copyFailed: 'El navegador bloqueó la copia. Selecciona tú mismo el código de arriba.',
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
      full: 'Este código ya se copió 30 veces aquí y puede que esté agotado, así que no se agrega a la lista.',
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
