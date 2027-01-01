import { defineToolI18n } from '../../i18n/tool';
import type { PluralForms } from '../../i18n/format';
import type { SplitMode } from './logic';

export interface Strings {
  inputLabel: string;
  placeholder: string;
  sample: string;
  clear: string;
  /** Link to comment-draw; empty in languages that tool does not have. */
  commentLink: string;
  modeAria: string;
  modePick: string;
  modeGroup: string;
  modeOrder: string;
  pickCountLabel: string;
  removeAfter: string;
  groupByAria: string;
  groupByCount: string;
  groupBySize: string;
  dedupe: string;
  copyResult: string;
  classTitle: string;
  classEmpty: string;
  classPrivacy: string;
  classSwitchAria: string;
  absentHint: string;
  rosterCopy: string;
  rosterRename: string;
  manualCopy: string;
  roundMemory: string;
  roundReset: string;
  saveOpen: string;
  rosterName: string;
  rosterNamePlaceholder: string;
  save: string;
  cancel: string;
  client: {
    /** How pasted lists are split into entries. */
    split: SplitMode;
    sample: string[];
    go: { pick: string; group: string; order: string };
    groupCount: string;
    groupSize: string;
    /** {n} entries in the list. */
    count: PluralForms;
    dupesSkipped: PluralForms;
    dupesIncluded: PluralForms;
    rolling: string;
    errorEmpty: string;
    /** {total} {count} */
    errorPickTooMany: string;
    /** {total} {groups} */
    errorGroupTooMany: string;
    /** {n} drawn, {total} in the list */
    pickedTitle: PluralForms;
    /** {n} entries */
    orderTitle: PluralForms;
    groupsTitle: PluralForms;
    /** {n} = group number */
    groupName: string;
    members: PluralForms;
    /** Copied line: {n} group number, {size} members, {names} joined with nameSeparator */
    copyGroupLine: string;
    nameSeparator: string;
    /** Switches from the saved lists back to the text box. */
    newList: string;
    /** {present} {absent} */
    attendance: string;
    absentTag: string;
    rosterDelete: string;
    rosterDeleteConfirm: string;
    /** {n} people, {name} */
    saved: PluralForms;
    /** Nobody drawn yet in this round: {drawn} {total} */
    roundStart: string;
    /** {drawn} {total} {left} */
    roundProgress: string;
    /** Everyone has been drawn: {drawn} {total} */
    roundDone: string;
    /** Fewer people were left than asked for, so all {n} were drawn. */
    roundShort: PluralForms;
    errorNobody: string;
    /** {total} {count} */
    errorClassPick: string;
    /** {total} {groups} */
    errorClassGroup: string;
    errorNameEmpty: string;
    errorNameTaken: string;
    errorNotSaved: string;
    errorChangeNotSaved: string;
  };
}

export default defineToolI18n<Strings>({
  'zh-TW': {
    inputLabel: '名單（每行一個）',
    placeholder: '王小明\n李小華\n陳小美\n林志明\n張春嬌',
    sample: '填入範例',
    clear: '清除',
    commentLink: '名單在 IG、FB 留言裡？整頁貼上就能抽',
    modeAria: '模式',
    modePick: '抽籤',
    modeGroup: '分組',
    modeOrder: '排順序',
    pickCountLabel: '抽出人數',
    removeAfter: '抽中後從名單移除',
    groupByAria: '分組方式',
    groupByCount: '依組數',
    groupBySize: '依每組人數',
    dedupe: '移除重複的項目',
    copyResult: '複製結果',
    classTitle: '我的班級',
    classEmpty: '貼上名單抽一次，再按「存成我的名單」取個名字，下次直接點班級就能抽。',
    classPrivacy:
      '名單只存在這台裝置的瀏覽器，不會上傳，清除瀏覽資料會消失。無痕視窗或 Safari 太久沒來也可能消失，請用「複製名單」另存一份。',
    classSwitchAria: '選擇名單',
    absentHint: '點一下今天不在的人，抽籤和分組都會略過，明天自動恢復。',
    rosterCopy: '複製名單',
    rosterRename: '重新命名',
    manualCopy: '瀏覽器沒有開放自動複製，請全選下面的名單自行複製',
    roundMemory: '本輪記憶：抽過的人不重複抽',
    roundReset: '重設本輪',
    saveOpen: '存成我的名單，下次不用再貼',
    rosterName: '名單名稱',
    rosterNamePlaceholder: '例如：三年二班',
    save: '儲存',
    cancel: '取消',
    client: {
      split: 'lines',
      sample: ['王小明', '李小華', '陳小美', '林志明', '張春嬌', '黃建宏', '吳怡君', '劉家豪', '蔡雅婷', '鄭宇翔'],
      go: { pick: '開始抽籤', group: '開始分組', order: '打亂順序' },
      groupCount: '組數',
      groupSize: '每組人數',
      count: { other: '共 {n} 個項目' },
      dupesSkipped: { other: '（已略過 {n} 個重複）' },
      dupesIncluded: { other: '（含 {n} 個重複）' },
      rolling: '抽籤中…',
      errorEmpty: '請先輸入名單，每行一個項目。',
      errorPickTooMany: '名單只有 {total} 個項目，無法抽出 {count} 個。',
      errorGroupTooMany: '名單只有 {total} 個項目，無法分成 {groups} 組。',
      pickedTitle: { other: '抽出 {n} 個（共 {total} 個）' },
      orderTitle: { other: '新順序（共 {n} 個）' },
      groupsTitle: { other: '分成 {n} 組' },
      groupName: '第 {n} 組',
      members: { other: '{n} 人' },
      copyGroupLine: '第 {n} 組（{size} 人）：{names}',
      nameSeparator: '、',
      newList: '貼上新名單',
      attendance: '可用 {present} 人、{absent} 人今天不在',
      absentTag: '今天不在',
      rosterDelete: '刪除名單',
      rosterDeleteConfirm: '再按一次確認',
      saved: { other: '已存成「{name}」，共 {n} 人。' },
      roundStart: '本輪已抽 {drawn} / {total} 人',
      roundProgress: '本輪已抽 {drawn} / {total} 人、剩餘 {left} 人',
      roundDone: '本輪已抽 {drawn} / {total} 人，已全數抽完',
      roundShort: { other: '本輪只剩 {n} 人，這次全部抽出。' },
      errorNobody: '目前沒有可抽的人，請先把今天有來的人點回來。',
      errorClassPick: '今天可用的只有 {total} 人，無法抽出 {count} 人。',
      errorClassGroup: '今天可用的只有 {total} 人，無法分成 {groups} 組。',
      errorNameEmpty: '請先輸入名單名稱。',
      errorNameTaken: '已經有同名的名單，請換一個名稱。',
      errorNotSaved: '沒有存成功：瀏覽器封鎖了儲存功能，或空間已滿。名單還在上面，可以照常抽籤。',
      errorChangeNotSaved: '沒有存成功：瀏覽器封鎖了儲存功能，或空間已滿。現在可以照常使用，但重新整理後這次的變更會消失。',
    },
  },
  en: {
    inputLabel: 'Names or items (one per line)',
    placeholder: 'Alex\nJordan\nTaylor\nSam\nMorgan',
    sample: 'Use sample names',
    clear: 'Clear',
    commentLink: '',
    modeAria: 'Mode',
    modePick: 'Pick winners',
    modeGroup: 'Make teams',
    modeOrder: 'Random order',
    pickCountLabel: 'How many to pick',
    removeAfter: 'Remove winners from the list',
    groupByAria: 'Split by',
    groupByCount: 'Number of teams',
    groupBySize: 'People per team',
    dedupe: 'Ignore duplicate entries',
    copyResult: 'Copy results',
    classTitle: 'My classes',
    classEmpty: 'Paste a list and draw once, then save it under a name. Next time, just tap the class.',
    classPrivacy:
      'Your lists stay in this browser on this device and are never uploaded. Clearing your browsing data deletes them. Private windows, or Safari after a long break, can lose them too, so keep a copy with “Copy list”.',
    classSwitchAria: 'Choose a list',
    absentHint: 'Tap anyone who’s out today to leave them out of draws and teams. They’re back automatically tomorrow.',
    rosterCopy: 'Copy list',
    rosterRename: 'Rename',
    manualCopy: 'Your browser blocked copying. Select the list below and copy it yourself',
    roundMemory: 'No repeats until everyone has been picked',
    roundReset: 'Reset round',
    saveOpen: 'Save this list for next time',
    rosterName: 'List name',
    rosterNamePlaceholder: 'e.g. Period 3',
    save: 'Save',
    cancel: 'Cancel',
    client: {
      split: 'lines',
      sample: ['Alex', 'Jordan', 'Taylor', 'Sam', 'Morgan', 'Casey', 'Riley', 'Jamie', 'Avery', 'Drew'],
      go: { pick: 'Pick a winner', group: 'Make teams', order: 'Shuffle order' },
      groupCount: 'Number of teams',
      groupSize: 'People per team',
      count: { one: '{n} entry', other: '{n} entries' },
      dupesSkipped: { one: ' ({n} duplicate ignored)', other: ' ({n} duplicates ignored)' },
      dupesIncluded: { one: ' (includes {n} duplicate)', other: ' (includes {n} duplicates)' },
      rolling: 'Drawing…',
      errorEmpty: 'Add some names first, one per line.',
      errorPickTooMany: 'The list only has {total} entries, so you can’t pick {count}.',
      errorGroupTooMany: 'The list only has {total} entries, so it can’t be split into {groups} teams.',
      pickedTitle: { one: '{n} winner from {total} entries', other: '{n} winners from {total} entries' },
      orderTitle: { one: 'Random order ({n} entry)', other: 'Random order ({n} entries)' },
      groupsTitle: { one: '{n} team', other: '{n} teams' },
      groupName: 'Team {n}',
      members: { one: '{n} person', other: '{n} people' },
      copyGroupLine: 'Team {n} ({size}): {names}',
      nameSeparator: ', ',
      newList: 'New list',
      attendance: '{present} here, {absent} out today',
      absentTag: 'Out today',
      rosterDelete: 'Delete list',
      rosterDeleteConfirm: 'Press again to delete',
      saved: { one: 'Saved “{name}” with {n} person.', other: 'Saved “{name}” with {n} people.' },
      roundStart: 'This round: {drawn} / {total} picked',
      roundProgress: 'This round: {drawn} / {total} picked, {left} left',
      roundDone: 'This round: {drawn} / {total} picked. Everyone has had a turn.',
      roundShort: {
        one: 'Only {n} person was left in this round, so they were picked.',
        other: 'Only {n} people were left in this round, so all of them were picked.',
      },
      errorNobody: 'There’s nobody to pick right now. Tap the people who are here to bring them back.',
      errorClassPick: 'People here today: {total}. You can’t pick {count}.',
      errorClassGroup: 'People here today: {total}. That’s not enough for {groups} teams.',
      errorNameEmpty: 'Enter a name for the list first.',
      errorNameTaken: 'You already have a list with that name. Try another one.',
      errorNotSaved: 'Not saved: your browser is blocking storage, or it’s full. Your list is still above and you can keep drawing.',
      errorChangeNotSaved:
        'Not saved: your browser is blocking storage, or it’s full. You can keep going, but this change will be gone after a reload.',
    },
  },
  ja: {
    inputLabel: '名前リスト（1 行に 1 つ、または「、」区切り）',
    placeholder: '佐藤\n鈴木\n高橋\n田中\n伊藤',
    sample: 'サンプルを入力',
    clear: 'クリア',
    commentLink: '',
    modeAria: 'モード',
    modePick: '抽選',
    modeGroup: 'グループ分け',
    modeOrder: '順番決め',
    pickCountLabel: '当選人数',
    removeAfter: '当選者をリストから外す',
    groupByAria: '分け方',
    groupByCount: 'グループ数で分ける',
    groupBySize: '1 グループの人数で分ける',
    dedupe: '重複した名前を除く',
    copyResult: '結果をコピー',
    classTitle: 'マイクラス',
    classEmpty: '名簿を貼り付けて一度抽選し、名前を付けて保存すると、次回からはクラスを選ぶだけで使えます。',
    classPrivacy:
      '名簿はこの端末のブラウザにだけ保存され、送信されません。閲覧データを消去すると消えます。プライベートウィンドウや、Safari でしばらく使わなかったときも消えることがあるので、「名簿をコピー」で控えを残してください。',
    classSwitchAria: '名簿を選ぶ',
    absentHint: '今日お休みの人を押すと、抽選とグループ分けから外れます。翌日には自動で戻ります。',
    rosterCopy: '名簿をコピー',
    rosterRename: '名前を変更',
    manualCopy: '自動でコピーできませんでした。下の名簿をすべて選択してコピーしてください',
    roundMemory: '全員が一巡するまで同じ人を選ばない',
    roundReset: '一巡をリセット',
    saveOpen: 'この名簿を保存（次回は貼り付け不要）',
    rosterName: '名簿の名前',
    rosterNamePlaceholder: '例：3 年 2 組',
    save: '保存',
    cancel: 'キャンセル',
    client: {
      split: 'ja',
      sample: ['佐藤', '鈴木', '高橋', '田中', '伊藤', '渡辺', '山本', '中村', '小林', '加藤'],
      go: { pick: '抽選する', group: 'グループ分けする', order: '順番を決める' },
      groupCount: 'グループ数',
      groupSize: '1 グループの人数',
      count: { other: '全 {n} 件' },
      dupesSkipped: { other: '（重複 {n} 件を除外）' },
      dupesIncluded: { other: '（重複 {n} 件を含む）' },
      rolling: '抽選中…',
      errorEmpty: '名前を 1 行に 1 つずつ入力してください。',
      errorPickTooMany: 'リストは {total} 件しかないため、{count} 人は選べません。',
      errorGroupTooMany: 'リストは {total} 件しかないため、{groups} グループには分けられません。',
      pickedTitle: { other: '当選 {n} 人（全 {total} 件から）' },
      orderTitle: { other: '新しい順番（全 {n} 件）' },
      groupsTitle: { other: '{n} グループに分けました' },
      groupName: 'グループ {n}',
      members: { other: '{n} 人' },
      copyGroupLine: 'グループ {n}（{size} 人）：{names}',
      nameSeparator: '、',
      newList: '新しい名簿',
      attendance: '参加 {present} 人・今日お休み {absent} 人',
      absentTag: 'お休み',
      rosterDelete: '名簿を削除',
      rosterDeleteConfirm: 'もう一度押すと削除',
      saved: { other: '「{name}」（{n} 人）を保存しました。' },
      roundStart: '今回の一巡：{drawn} / {total} 人が抽選済み',
      roundProgress: '今回の一巡：{drawn} / {total} 人が抽選済み・残り {left} 人',
      roundDone: '今回の一巡：{drawn} / {total} 人が抽選済み。全員に当たりました',
      roundShort: { other: '今回の一巡は残り {n} 人だったため、全員を選びました。' },
      errorNobody: '抽選できる人がいません。出席している人を押して、お休みを解除してください。',
      errorClassPick: '今日参加できるのは {total} 人なので、{count} 人は選べません。',
      errorClassGroup: '今日参加できるのは {total} 人なので、{groups} グループには分けられません。',
      errorNameEmpty: '名簿の名前を入力してください。',
      errorNameTaken: '同じ名前の名簿がすでにあります。別の名前にしてください。',
      errorNotSaved:
        '保存できませんでした。ブラウザが保存を許可していないか、空き容量がありません。名簿は上に残っているので、このまま抽選できます。',
      errorChangeNotSaved:
        '保存できませんでした。ブラウザが保存を許可していないか、空き容量がありません。このまま使えますが、再読み込みすると今回の変更は消えます。',
    },
  },
  es: {
    inputLabel: 'Nombres o elementos (uno por línea)',
    placeholder: 'Sofía\nMateo\nValentina\nSantiago\nCamila',
    sample: 'Usar nombres de ejemplo',
    clear: 'Borrar',
    commentLink: '',
    modeAria: 'Modo',
    modePick: 'Sortear ganadores',
    modeGroup: 'Hacer equipos',
    modeOrder: 'Orden al azar',
    pickCountLabel: 'Cuántos sacar',
    removeAfter: 'Quitar a los ganadores de la lista',
    groupByAria: 'Dividir por',
    groupByCount: 'Número de equipos',
    groupBySize: 'Personas por equipo',
    dedupe: 'Ignorar nombres repetidos',
    copyResult: 'Copiar resultados',
    classTitle: 'Mis clases',
    classEmpty: 'Pega una lista, haz un sorteo y guárdala con un nombre. La próxima vez solo tienes que elegir la clase.',
    classPrivacy:
      'Tus listas se guardan solo en el navegador de este dispositivo y no se suben a ningún lado. Si borras los datos de navegación, se pierden. También pueden perderse en ventanas privadas o si pasas mucho tiempo sin entrar desde Safari, así que guarda una copia con “Copiar lista”.',
    classSwitchAria: 'Elegir una lista',
    absentHint: 'Toca a quien faltó hoy para dejarlo fuera de los sorteos y equipos. Mañana vuelve a entrar automáticamente.',
    rosterCopy: 'Copiar lista',
    rosterRename: 'Cambiar nombre',
    manualCopy: 'El navegador no permitió copiar. Selecciona la lista de abajo y cópiala',
    roundMemory: 'No repetir a nadie hasta que salgan todos',
    roundReset: 'Reiniciar ronda',
    saveOpen: 'Guardar esta lista para la próxima vez',
    rosterName: 'Nombre de la lista',
    rosterNamePlaceholder: 'Ej.: 3.º B',
    save: 'Guardar',
    cancel: 'Cancelar',
    client: {
      split: 'lines',
      sample: ['Sofía', 'Mateo', 'Valentina', 'Santiago', 'Camila', 'Diego', 'Ximena', 'Emiliano', 'Regina', 'Leonardo'],
      go: { pick: 'Sacar ganador', group: 'Hacer equipos', order: 'Mezclar orden' },
      groupCount: 'Número de equipos',
      groupSize: 'Personas por equipo',
      count: { other: '{n} en la lista' },
      dupesSkipped: { one: ' ({n} repetido ignorado)', other: ' ({n} repetidos ignorados)' },
      dupesIncluded: { one: ' (incluye {n} repetido)', other: ' (incluye {n} repetidos)' },
      rolling: 'Sorteando…',
      errorEmpty: 'Primero agrega nombres, uno por línea.',
      errorPickTooMany: 'La lista solo tiene {total} nombres, así que no puedes sacar {count}.',
      errorGroupTooMany: 'La lista solo tiene {total} nombres, así que no se puede dividir en {groups} equipos.',
      pickedTitle: { one: '{n} ganador de {total} en la lista', other: '{n} ganadores de {total} en la lista' },
      orderTitle: { one: 'Orden al azar ({n} nombre)', other: 'Orden al azar ({n} nombres)' },
      groupsTitle: { one: '{n} equipo', other: '{n} equipos' },
      groupName: 'Equipo {n}',
      members: { one: '{n} persona', other: '{n} personas' },
      copyGroupLine: 'Equipo {n} ({size}): {names}',
      nameSeparator: ', ',
      newList: 'Lista nueva',
      attendance: 'Disponibles: {present} · Faltaron hoy: {absent}',
      absentTag: 'Faltó hoy',
      rosterDelete: 'Eliminar lista',
      rosterDeleteConfirm: 'Toca otra vez para eliminar',
      saved: { one: 'Se guardó “{name}” con {n} persona.', other: 'Se guardó “{name}” con {n} personas.' },
      roundStart: 'Esta ronda: ya salieron {drawn} / {total}',
      roundProgress: 'Esta ronda: ya salieron {drawn} / {total}, por salir: {left}',
      roundDone: 'Esta ronda: ya salieron {drawn} / {total}. Ya pasaron todos.',
      roundShort: {
        one: 'En esta ronda solo quedaba {n} persona y ya salió.',
        other: 'En esta ronda solo quedaban {n} personas y ya salieron todas.',
      },
      errorNobody: 'Ahora no hay nadie para sortear. Toca a quienes sí vinieron para volver a incluirlos.',
      errorClassPick: 'Disponibles hoy: {total}. No puedes sacar {count}.',
      errorClassGroup: 'Disponibles hoy: {total}. No alcanzan para {groups} equipos.',
      errorNameEmpty: 'Primero escribe un nombre para la lista.',
      errorNameTaken: 'Ya tienes una lista con ese nombre. Prueba con otro.',
      errorNotSaved:
        'No se guardó: el navegador bloquea el almacenamiento o está lleno. Tu lista sigue arriba y puedes seguir sorteando.',
      errorChangeNotSaved:
        'No se guardó: el navegador bloquea el almacenamiento o está lleno. Puedes seguir, pero este cambio se perderá al recargar la página.',
    },
  },
});
