import { defineToolI18n } from '../../i18n/tool';
import type { CandleId, HeadlineTemplates, OrdinalForms, ThemeId } from './logic';

/** The form next to the cake (zh-TW, ja). */
export interface FormStrings {
  title: string;
  name: string;
  namePlaceholder: string;
  age: string;
  ageHint: string;
  message: string;
  messagePlaceholder: string;
  messageHint: string;
  from: string;
  fromPlaceholder: string;
  theme: string;
  linkTitle: string;
  linkLabel: string;
  copy: string;
  share: string;
  preview: string;
  linkPrivacy: string;
  draftHint: string;
}

/** One of the six ready-made messages: who it is for, and the words. */
export interface Line {
  label: string;
  text: string;
}

/** The finished cake you change on the spot (en, es). */
export interface QuickStrings {
  /** A big "make a wish" before the blowing starts. */
  wish?: string;
  /** After the first tapped candle. */
  keepGoing: string;
  /** The box next to the cake when blowing does not work, and its reason when the sound is too soft. */
  fallbackHint: string;
  tooQuiet: string;
  /** Under the lines, once the message shows. */
  editHint: string;
  nameEmpty: string;
  nameAria: string;
  messageEmpty: string;
  messageAria: string;
  fromEmpty: string;
  fromAria: string;
  linesLabel: string;
  lines: [Line, Line, Line, Line, Line, Line];
  /** Index in `lines` of the message a new cake starts with. */
  sample: number;
  /** Sample messages of earlier versions of the page, which stored them in drafts. */
  oldSamples: string[];
  send: string;
  whatsapp?: string;
  /** Under the send button. */
  free: string;
  copied: string;
  copiedNote: string;
  copyFailed: string;
  copyAgain: string;
  linkLabel: string;
  moreOptions: string;
  age: string;
  ageHint: string;
  ageError: string;
  candle: string;
  candles: Record<CandleId, string>;
  theme: string;
  photo: string;
  photoHint: string;
  photoPick: string;
  photoChange: string;
  photoRemove: string;
  photoFrameAria: string;
  photoFrameHint: string;
  photoZoom: string;
  photoError: string;
  linkPrivacy: string;
  preview: string;
  previewNote: string;
  previewBack: string;
  /** An unfinished cake from this browser was opened, or set aside for a new one. */
  draftBack: string;
  startOver: string;
  draftKept: string;
  openDraft: string;
}

export interface Strings {
  cakeAria: string;
  quickBlow: string;
  tapHint: string;
  micPrivacy: string;
  meterLabel: string;
  relight: string;
  replay: string;
  makeOwn: string;
  /** Link to a finished birthday scratch card, in locales that have one (en, es). */
  scratchCard?: string;
  /** Link to the custom card pack once the candles are out. Left out where it is not offered. */
  cardPack?: string;
  /** Link to the scratch card's birthday coupon, shown with the message; left out where that page has no coupon. */
  sendCoupon?: string;
  invalidLink: string;
  themes: Record<ThemeId, string>;
  /** The form, in locales that open on it (zh-TW, ja). */
  maker?: FormStrings;
  client: {
    /** zh keeps the age and 歲 together with a no-break space. */
    headline: HeadlineTemplates;
    /** {n} = age; only en uses more than one form. */
    ordinal: OrdinalForms;
    /** {from} = sender. */
    fromLine: string;
    fromNone: string;
    /** Signature under the message, {from}. */
    sign: string;
    wish: string;
    listening: string;
    micTip: string;
    talking: string;
    allOut: string;
    micStart: string;
    micStop: string;
    micErrors: Record<'denied' | 'notFound' | 'unsupported' | 'failed', string>;
    mute: string;
    unmute: string;
    shareTitle: string;
    shareText: string;
    /** {n} / {max} characters, for the form. */
    counter?: string;
    defaultMessage?: string;
    copyFailed?: string;
    /** Present = the page opens on a finished cake instead of the form. */
    quick?: QuickStrings;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    cakeAria: '生日蛋糕',
    quickBlow: '用按的吹熄',
    tapHint: '沒有麥克風也沒關係：直接點或滑過蠟燭就能吹熄。',
    micPrivacy: '麥克風的聲音只在你的瀏覽器裡即時分析，不會錄音，也不會上傳。',
    meterLabel: '風力',
    relight: '重新點燃蠟燭',
    replay: '再聽一次生日快樂歌',
    makeOwn: '也做一個送給別人',
    sendCoupon: '送一張生日兌換券',
    invalidLink: '這個生日蛋糕連結打不開，可能複製時少了一段。你可以在下面自己做一個新的。',
    themes: { strawberry: '草莓', chocolate: '巧克力', matcha: '抹茶', vanilla: '香草', blueberry: '藍莓' },
    maker: {
      title: '做一個生日蛋糕',
      name: '壽星的名字',
      namePlaceholder: '例如：小安',
      age: '幾歲（可不填）',
      ageHint: '10 歲以下每歲插一根蠟燭，11 歲起改插數字蠟燭；不填就插 5 根。',
      message: '想說的話',
      messagePlaceholder: '寫下你的生日祝福',
      messageHint: '蠟燭全部吹熄後才會出現。',
      from: '你的名字',
      fromPlaceholder: '例如：阿哲',
      theme: '蛋糕口味',
      linkTitle: '分享連結',
      linkLabel: '生日蛋糕連結',
      copy: '複製連結',
      share: '分享',
      preview: '預覽收到的樣子',
      linkPrivacy:
        '名字和祝福都放在連結的「#」後面，不會傳到伺服器，LINE 等通訊軟體的連結預覽也看不到內容；但拿到連結的人都能打開來看。',
      draftHint: '草稿只存在這個瀏覽器。',
    },
    client: {
      headline: {
        plain: '生日快樂！',
        name: '{name}，生日快樂！',
        age: '{age} 歲生日快樂！',
        nameAge: '{name}，{age} 歲生日快樂！',
      },
      ordinal: { other: '{n}' },
      fromLine: '{from} 送你一個生日蛋糕',
      fromNone: '送你一個生日蛋糕',
      sign: '— {from}',
      wish: '先閉上眼睛許個願，再吹熄蠟燭。',
      listening: '對著麥克風用力吹氣！',
      micTip: '手機的麥克風通常在底部，對著那裡吹最容易吹熄。',
      talking: '聽起來像在說話。對著麥克風「呼——」吹一口長長的氣試試看。',
      allOut: '蠟燭全吹熄了，願望收到！',
      micStart: '開啟麥克風吹蠟燭',
      micStop: '關閉麥克風',
      micErrors: {
        denied: '沒有取得麥克風權限。可以直接點蠟燭吹熄，或在瀏覽器的網站設定允許麥克風後再試一次。',
        notFound: '找不到麥克風。直接點或滑過蠟燭也能吹熄。',
        unsupported: '這個瀏覽器不能使用麥克風（部分 App 的內建瀏覽器會這樣）。可以直接點蠟燭，或改用 Safari、Chrome 開啟連結。',
        failed: '麥克風無法啟動，可能正被其他 App 使用。直接點蠟燭也能吹熄。',
      },
      mute: '靜音',
      unmute: '開啟聲音',
      shareTitle: '送你一個生日蛋糕',
      shareText: '送你一個生日蛋糕，打開來許個願、吹蠟燭吧！',
      counter: '{n} / {max}',
      defaultMessage: '生日快樂！願你新的一歲平安健康，天天都有好事發生。',
      copyFailed: '無法自動複製，請長按上面的連結手動複製。',
    },
  },
  en: {
    cakeAria: 'Birthday cake',
    quickBlow: 'Blow out with a button',
    tapHint: 'No microphone? Tap or swipe across the candles.',
    micPrivacy: 'Your microphone sound is checked live in your browser. It is never recorded or uploaded, and the mic turns off when the candles are out.',
    meterLabel: 'Wind',
    relight: 'Relight the candles',
    replay: 'Play the song again',
    makeOwn: 'Your turn: make one',
    scratchCard: 'Send a birthday scratch card',
    sendCoupon: 'Send a birthday coupon',
    cardPack: 'Make a card pack for a friend',
    invalidLink: 'This birthday cake link can’t be opened. Part of it may have been cut off when it was copied. Ask for the link again, or make a cake below.',
    themes: { strawberry: 'Strawberry', chocolate: 'Chocolate', matcha: 'Matcha', vanilla: 'Vanilla', blueberry: 'Blueberry' },
    client: {
      headline: {
        plain: 'Happy birthday!',
        name: 'Happy birthday, {name}!',
        age: 'Happy {age} birthday!',
        nameAge: 'Happy {age} birthday, {name}!',
      },
      ordinal: { one: '{n}st', two: '{n}nd', few: '{n}rd', other: '{n}th' },
      fromLine: '{from} sent you a birthday cake',
      fromNone: 'A birthday cake for you',
      sign: '— {from}',
      wish: 'Make a wish, then blow out the candles.',
      listening: 'Blow hard into the microphone!',
      micTip: 'On a phone, the microphone is usually on the bottom edge. Aim there.',
      talking: 'That sounds like talking. Try one long “whoosh” right at the microphone.',
      allOut: 'All out! Your wish is on its way.',
      micStart: 'Blow with the microphone',
      micStop: 'Turn off the microphone',
      micErrors: {
        denied: 'The microphone is blocked. To use your breath, allow it in your browser’s site settings and try again.',
        notFound: 'No microphone was found on this device.',
        unsupported: 'This browser can’t use the microphone. Some in-app browsers can’t. Safari and Chrome can.',
        failed: 'The microphone didn’t start. Another app may be using it.',
      },
      mute: 'Mute',
      unmute: 'Sound on',
      shareTitle: 'A birthday cake for you',
      shareText: 'I made you a birthday cake. Open it, make a wish and blow out the candles!',
      quick: {
        keepGoing: 'Keep going! Tap or swipe the ones still lit.',
        fallbackHint: 'You can tap the candles or use the button to blow them out.',
        tooQuiet: 'That was too soft to count. Move closer to the microphone and blow harder, or skip the mic.',
        editHint: 'Tap the name or the message to change it.',
        nameEmpty: 'add a name',
        nameAria: 'Birthday person’s name',
        messageEmpty: 'Write your message',
        messageAria: 'Birthday message',
        fromEmpty: 'your name',
        fromAria: 'Your name',
        linesLabel: 'Pick a message',
        lines: [
          { label: 'Partner', text: 'Happy birthday, my love. Every year with you is my favorite one so far.' },
          { label: 'Mom', text: 'Happy birthday, Mom! Thank you for everything you do, even the things you think we don’t notice.' },
          { label: 'Friend', text: 'Happy birthday! Thanks for always picking up the phone. Let’s celebrate soon.' },
          { label: 'Child', text: 'Happy birthday, kiddo! You make us laugh every single day. We love you so much.' },
          { label: 'Coworker', text: 'Happy birthday! Thanks for making workdays better. I hope today has cake and no meetings.' },
          { label: 'Anyone', text: 'Happy birthday! I hope today is full of good food, good news and people you love.' },
        ],
        sample: 5,
        oldSamples: ['Happy birthday! Wishing you a year full of good days, good news and good company.'],
        send: 'Send to the birthday person',
        free: 'Free, no account. It opens in their browser.',
        copied: 'Link copied',
        copiedNote: 'Link copied. Paste it in a chat with the birthday person.',
        copyFailed: 'The link couldn’t be copied. Tap the button again, or copy it from this box.',
        copyAgain: 'Copy the link',
        linkLabel: 'Birthday cake link',
        moreOptions: 'More options: age, candles, flavor, portrait',
        age: 'Age (optional)',
        ageHint: 'Up to 10, one candle per year. From 11, number candles.',
        ageError: 'Enter a whole number from 1 to 120, or leave it blank.',
        candle: 'Candles',
        candles: { striped: 'Striped', pastel: 'Pastel', gold: 'Gold' },
        theme: 'Cake flavor',
        photo: 'Portrait on the cake',
        photoHint: 'Pick a photo of a face and it becomes a four-color icing portrait. The photo stays on your device. Only the small portrait goes in the link.',
        photoPick: 'Choose a photo',
        photoChange: 'Choose another photo',
        photoRemove: 'Remove the portrait',
        photoFrameAria: 'Portrait position. Drag it, or use the arrow keys.',
        photoFrameHint: 'Drag to center the face.',
        photoZoom: 'Zoom',
        photoError: 'This file couldn’t be opened as a photo. Try a JPG or PNG.',
        linkPrivacy: 'The cake is stored in the link itself, after the #, so it never reaches our server. Anyone with the link can open it.',
        preview: 'See what they’ll get',
        previewNote: 'This is what the birthday person sees.',
        previewBack: 'Back to editing',
        draftBack: 'This is the cake you were making. You can keep going.',
        startOver: 'Start a new one',
        draftKept: 'The cake you were making is still here.',
        openDraft: 'Open it',
      },
    },
  },
  es: {
    cakeAria: 'Pastel de cumpleaños',
    quickBlow: 'Apagar con un botón',
    tapHint: '¿Sin micrófono? Toca las velas o desliza el dedo sobre ellas.',
    micPrivacy: 'El sonido del micrófono se analiza en tu navegador al momento. No se graba ni se sube, y el micrófono se apaga cuando ya no quedan velas.',
    meterLabel: 'Soplido',
    relight: 'Volver a encender las velas',
    replay: 'Repetir la canción',
    makeOwn: 'Ahora te toca a ti: haz uno',
    scratchCard: 'Enviar una tarjeta de cumpleaños para raspar',
    invalidLink: 'No se puede abrir este enlace. Quizá se cortó una parte al copiarlo. Pide que te lo manden otra vez o haz un pastel aquí abajo.',
    themes: { strawberry: 'Fresa', chocolate: 'Chocolate', matcha: 'Matcha', vanilla: 'Vainilla', blueberry: 'Arándano' },
    client: {
      headline: {
        plain: '¡Feliz cumpleaños!',
        name: '¡Feliz cumpleaños, {name}!',
        age: '¡Feliz cumpleaños número {age}!',
        nameAge: '¡Feliz cumpleaños número {age}, {name}!',
      },
      ordinal: { other: '{n}' },
      fromLine: '{from} te mandó un pastel de cumpleaños',
      fromNone: 'Un pastel de cumpleaños para ti',
      sign: '— {from}',
      wish: 'Cierra los ojos y sopla las velas.',
      listening: '¡Sopla fuerte hacia el micrófono!',
      micTip: 'En el celular, el micrófono suele estar en el borde de abajo. Sopla hacia ahí.',
      talking: 'Eso suena a que estás hablando. Prueba con un soplido largo, “fuuu”, justo hacia el micrófono.',
      allOut: '¡Se apagaron todas! Tu deseo ya va en camino.',
      micStart: 'Soplar con el micrófono',
      micStop: 'Apagar el micrófono',
      micErrors: {
        denied: 'El micrófono está bloqueado. Si quieres soplar, permítelo en los ajustes del sitio en tu navegador y vuelve a intentarlo.',
        notFound: 'No encontramos un micrófono en este dispositivo.',
        unsupported: 'Este navegador no puede usar el micrófono. Pasa con el navegador interno de algunas apps. En Safari o Chrome sí funciona.',
        failed: 'El micrófono no se encendió. Quizá otra app lo está usando.',
      },
      mute: 'Silenciar',
      unmute: 'Activar sonido',
      shareTitle: 'Un pastel de cumpleaños para ti',
      shareText: 'Te hice un pastel de cumpleaños. Ábrelo, pide un deseo y sopla las velas.',
      quick: {
        wish: 'Pide un deseo',
        keepGoing: '¡Sigue! Toca las que faltan o desliza el dedo sobre ellas.',
        fallbackHint: 'Puedes tocar las velas o usar el botón para apagarlas.',
        tooQuiet: 'El soplido se oyó muy bajito. Acércate al micrófono y sopla más fuerte, o apágalas sin micrófono.',
        editHint: 'Toca el nombre o el mensaje para cambiarlo.',
        nameEmpty: 'pon su nombre',
        nameAria: 'Nombre de quien cumple años',
        messageEmpty: 'Escribe tu mensaje',
        messageAria: 'Mensaje de cumpleaños',
        fromEmpty: 'tu nombre',
        fromAria: 'Tu nombre',
        linesLabel: 'Elige un mensaje',
        lines: [
          { label: 'Pareja', text: 'Feliz cumpleaños, mi amor. Contigo, cada año me gusta más que el anterior.' },
          { label: 'Mamá', text: '¡Feliz cumpleaños, mamá! Gracias por todo lo que haces por nosotros, hasta por lo que crees que no vemos.' },
          { label: 'Amistad', text: '¡Feliz cumpleaños! Gracias por estar siempre, en las buenas y en las malas. ¡Hay que celebrarlo pronto!' },
          { label: 'Hija o hijo', text: '¡Feliz cumpleaños, mi cielo! Nos alegras la casa todos los días. Te queremos muchísimo.' },
          { label: 'Trabajo', text: '¡Feliz cumpleaños! Gracias por hacer más llevadero el trabajo. Que hoy haya pastel y ninguna reunión.' },
          { label: '15 años', text: '¡Felices quince! Hoy empieza una etapa muy bonita y estamos muy orgullosos de ti. ¡Disfruta tu día!' },
        ],
        sample: 2,
        oldSamples: [],
        send: 'Enviar a quien cumple años',
        whatsapp: 'Enviar por WhatsApp',
        free: 'Gratis y sin cuenta. Se abre en su navegador.',
        copied: 'Enlace copiado',
        copiedNote: 'Enlace copiado. Pégalo en el chat de quien cumple años.',
        copyFailed: 'No se pudo copiar el enlace. Toca otra vez el botón o cópialo de este cuadro.',
        copyAgain: 'Copiar el enlace',
        linkLabel: 'Enlace del pastel de cumpleaños',
        moreOptions: 'Más opciones: edad, velas, sabor y retrato',
        age: 'Edad (opcional)',
        ageHint: 'Hasta los 10, una vela por año. Desde los 11, velas de número.',
        ageError: 'Escribe un número entero del 1 al 120 o deja el espacio vacío.',
        candle: 'Velas',
        candles: { striped: 'A rayas', pastel: 'Pastel', gold: 'Doradas' },
        theme: 'Sabor del pastel',
        photo: 'Retrato en el pastel',
        photoHint: 'Elige la foto de una cara y se convierte en un retrato de glaseado de cuatro colores. La foto se queda en tu dispositivo. En el enlace solo va el retrato pequeño.',
        photoPick: 'Elegir una foto',
        photoChange: 'Elegir otra foto',
        photoRemove: 'Quitar el retrato',
        photoFrameAria: 'Posición del retrato. Arrástralo o usa las flechas del teclado.',
        photoFrameHint: 'Arrastra para centrar la cara.',
        photoZoom: 'Acercar',
        photoError: 'No se pudo abrir este archivo como foto. Prueba con un JPG o PNG.',
        linkPrivacy: 'El pastel va dentro del enlace, después del #, así que nunca llega a nuestro servidor. Quien tenga el enlace puede abrirlo.',
        preview: 'Ver lo que va a recibir',
        previewNote: 'Así lo ve quien cumple años.',
        previewBack: 'Volver a editar',
        draftBack: 'Este es el pastel que estabas haciendo. Puedes seguir.',
        startOver: 'Empezar uno nuevo',
        draftKept: 'El pastel que estabas haciendo sigue aquí.',
        openDraft: 'Abrirlo',
      },
    },
  },
  ja: {
    cakeAria: 'バースデーケーキ',
    quickBlow: 'ボタンで吹き消す',
    tapHint: 'マイクがなくても大丈夫。ろうそくをタップするか、指でなぞると消せます。',
    micPrivacy: 'マイクの音はブラウザの中でその場で解析するだけで、録音もアップロードもしません。',
    meterLabel: '風の強さ',
    relight: 'もう一度火をつける',
    replay: 'もう一度曲を流す',
    makeOwn: '誰かに贈るケーキを作る',
    invalidLink: 'このバースデーケーキのリンクを開けませんでした。コピーしたときに一部が欠けた可能性があります。下で新しく作れます。',
    themes: { strawberry: 'いちご', chocolate: 'チョコレート', matcha: '抹茶', vanilla: 'バニラ', blueberry: 'ブルーベリー' },
    maker: {
      title: 'バースデーケーキを作る',
      name: 'お祝いする人の名前',
      namePlaceholder: '例：さくら',
      age: '年齢（任意）',
      ageHint: '10歳までは年の数だけろうそくを立て、11歳からは数字のろうそくになります。空欄なら5本です。',
      message: 'メッセージ',
      messagePlaceholder: 'お祝いのメッセージを書きましょう',
      messageHint: 'ろうそくがすべて消えると表示されます。',
      from: 'あなたの名前',
      fromPlaceholder: '例：ゆうき',
      theme: 'ケーキの種類',
      linkTitle: '共有リンク',
      linkLabel: 'バースデーケーキのリンク',
      copy: 'リンクをコピー',
      share: '共有',
      preview: '受け取る側の画面を見る',
      linkPrivacy:
        '名前とメッセージはリンクの「#」より後ろに入っているため、サーバーには送られず、LINE などのリンクプレビューにも表示されません。ただし、リンクを知っている人なら誰でも読めます。',
      draftHint: '下書きはこのブラウザにだけ保存されます。',
    },
    client: {
      headline: {
        plain: 'お誕生日おめでとう！',
        name: '{name}、お誕生日おめでとう！',
        age: '{age}歳のお誕生日おめでとう！',
        nameAge: '{name}、{age}歳のお誕生日おめでとう！',
      },
      ordinal: { other: '{n}' },
      fromLine: '{from} からバースデーケーキが届きました',
      fromNone: 'バースデーケーキが届きました',
      sign: '{from} より',
      wish: '目を閉じて願いごとをしたら、ろうそくを吹き消しましょう。',
      listening: 'マイクに向かって「フーッ」と強く吹いてください',
      micTip: 'スマホのマイクはたいてい本体の下側にあります。そこを狙って吹くと消えやすくなります。',
      talking: '話し声のようです。マイクに向かって長く「フーッ」と吹いてみてください。',
      allOut: 'ぜんぶ消えました！願いがかないますように。',
      micStart: 'マイクで吹き消す',
      micStop: 'マイクをオフにする',
      micErrors: {
        denied: 'マイクの使用が許可されていません。ろうそくをタップして消すか、ブラウザのサイト設定でマイクを許可してからもう一度お試しください。',
        notFound: 'マイクが見つかりません。ろうそくをタップするか、指でなぞって消してください。',
        unsupported: 'このブラウザではマイクを使えません（アプリ内ブラウザでは使えないことがあります）。ろうそくをタップするか、Safari や Chrome でリンクを開いてください。',
        failed: 'マイクを起動できませんでした。ほかのアプリが使用中かもしれません。ろうそくをタップして消してください。',
      },
      mute: 'ミュート',
      unmute: '音を出す',
      shareTitle: 'バースデーケーキを贈ります',
      shareText: 'バースデーケーキを作りました。開いて願いごとをしたら、ろうそくを吹き消してね！',
      counter: '{n} / {max}',
      defaultMessage: 'お誕生日おめでとう！すてきな一年になりますように。',
      copyFailed: '自動でコピーできませんでした。上のリンクを長押ししてコピーしてください。',
    },
  },
});
