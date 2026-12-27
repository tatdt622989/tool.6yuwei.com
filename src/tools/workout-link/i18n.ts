import { defineToolI18n } from '../../i18n/tool';
import type { DraftErrorCode, TextStrings } from './logic';

/** The send/copy box under a finished link, once for the coach and once for the student. */
export interface ShareStrings {
  aria: string;
  textLabel: string;
  linkLabel: string;
  line: string;
  copyAll: string;
  copyLink: string;
}

export interface Strings {
  privacy: string;
  linkError: string;
  pasteLabel: string;
  pastePlaceholder: string;
  pasteHint: string;
  parse: string;
  /** {title} */
  sampleButton: string;
  undo: string;
  rowsLabel: string;
  sets: string;
  reps: string;
  weight: string;
  rest: string;
  name: string;
  weightPlaceholder: string;
  restPlaceholder: string;
  confirmRow: string;
  toNote: string;
  addRow: string;
  titleLabel: string;
  titlePlaceholder: string;
  noteLabel: string;
  notePlaceholder: string;
  make: string;
  planShare: ShareStrings;
  reportShare: ShareStrings;
  preview: string;
  manualLabel: string;
  selectAll: string;
  saveError: string;
  noteHeading: string;
  prev: string;
  next: string;
  complete: string;
  restAdd: string;
  restSkip: string;
  overview: string;
  restart: string;
  sound: string;
  lockHint: string;
  stop: string;
  statDone: string;
  statPlanned: string;
  statActual: string;
  statDiff: string;
  makeReport: string;
  own: string;
  reportEyebrow: string;
  planEyebrow: string;
  thSet: string;
  thPlanned: string;
  thActual: string;
  nextPlan: string;
  nextPlanHint: string;
  client: {
    text: TextStrings;
    samples: { title: string; note: string; text: string }[];
    /** {n} exercises */
    parsed: string;
    /** {n} lines */
    parsedPending: string;
    /** {n} header rows */
    parsedHeaders: string;
    nothingToParse: string;
    /** {n} {max} */
    pasteTooLong: string;
    sampleLoaded: string;
    /** {name} */
    rowDeleted: string;
    unnamed: string;
    draftRestored: string;
    clearDraft: string;
    cleared: string;
    blank: string;
    blankUndo: string;
    fromReport: string;
    textChanged: string;
    movedToNote: string;
    /** {source} */
    pending: string;
    /** Accessible names inside a row: {n} */
    rowName: string;
    rowSets: string;
    rowReps: string;
    rowWeight: string;
    rowRest: string;
    rowUp: string;
    rowDown: string;
    rowDelete: string;
    /** {row} and the limits {max} */
    errors: Record<DraftErrorCode, string>;
    /** {n} */
    moreErrors: string;
    /** {n} {max} */
    linkTooLong: string;
    planUntitled: string;
    reportUntitled: string;
    /** {i} {n} */
    exercisePosition: string;
    /** {i} {n} */
    setPosition: string;
    exerciseDone: string;
    targetReps: string;
    targetWeight: string;
    targetNoWeight: string;
    /** {n} */
    targetRest: string;
    /** {n} */
    setLabel: string;
    setWeight: string;
    setReps: string;
    setDone: string;
    setUndo: string;
    kg: string;
    reps: string;
    /** {name} */
    goNext: string;
    seeResult: string;
    badWeight: string;
    badReps: string;
    /** {n} */
    resting: string;
    restOver: string;
    /** {name} {done} {sets} */
    overviewItem: string;
    /** {done} {sets} */
    overviewCount: string;
    /** {done} {sets} */
    progressRestored: string;
    restarted: string;
    allDone: string;
    partlyDone: string;
    /** {done} {sets} */
    setsDone: string;
    /** {n} */
    kgValue: string;
    /** {names} */
    unweighted: string;
    notDone: string;
    /** {weight} {reps} */
    setValue: string;
    setValueBody: string;
  };
}

const zh: Strings = {
  privacy: '資料只放在網址 # 後面，沒有加密、不會上傳伺服器。拿到連結的人都看得到內容，請不要填全名、電話或病史。',
  linkError: '這條連結不完整，打不開。請對方按「只複製連結」重新傳一次。',
  pasteLabel: '貼上課表（文字或 Excel）',
  pastePlaceholder: '深蹲 4x8 60kg 休90\n啞鈴臥推 3x10 17.5kg 休60\n徒手弓箭步 3x12',
  pasteHint: '一行一個動作：名稱、組數x次數、重量、休息秒數。Excel 欄位順序是動作、組數、次數、重量、休息。',
  parse: '整理課表',
  sampleButton: '範例：{title}',
  undo: '復原',
  rowsLabel: '課表內容',
  sets: '組數',
  reps: '次數',
  weight: '重量 kg',
  rest: '休息秒',
  name: '動作',
  weightPlaceholder: '徒手',
  restPlaceholder: '不計時',
  confirmRow: '這樣沒錯',
  toNote: '移到教練提醒',
  addRow: '新增一個動作',
  titleLabel: '課表名稱（選填）',
  titlePlaceholder: '例如：下肢基礎訓練',
  noteLabel: '教練提醒（選填）',
  notePlaceholder: '例如：重量抓最後兩下有點吃力就好',
  make: '產生課表連結',
  planShare: {
    aria: '課表連結',
    textLabel: '傳給學員的文字',
    linkLabel: '學員連結',
    line: '傳到 LINE',
    copyAll: '複製文字和連結',
    copyLink: '只複製連結',
  },
  reportShare: {
    aria: '給教練的回報',
    textLabel: '傳給教練的文字',
    linkLabel: '回報連結',
    line: '傳到 LINE',
    copyAll: '複製文字和連結',
    copyLink: '只複製連結',
  },
  preview: '先看學員的畫面',
  manualLabel: '瀏覽器不讓網頁複製，請全選這一格再自己複製：',
  selectAll: '全選',
  saveError: '這個瀏覽器存不了進度，練完並傳出回報前，不要關掉或重新整理這一頁。',
  noteHeading: '教練提醒',
  prev: '上一個',
  next: '下一個',
  complete: '完成這一組',
  restAdd: '+30 秒',
  restSkip: '跳過休息',
  overview: '看總覽',
  restart: '清掉紀錄，從頭練',
  sound: '休息結束時發出聲音',
  lockHint: '鎖屏或切到別的 App 時，提醒可能會晚到；回到這一頁，剩餘時間仍然正確。',
  stop: '先練到這裡，看成果',
  statDone: '完成組數',
  statPlanned: '預定總訓練量',
  statActual: '實際總訓練量',
  statDiff: '實際比預定',
  makeReport: '產生回報給教練',
  own: '自己也排一份，傳給一起練的朋友',
  reportEyebrow: '學員回報',
  planEyebrow: '今天的課表',
  thSet: '組',
  thPlanned: '預定',
  thActual: '實際',
  nextPlan: '用這次的重量排下一次',
  nextPlanHint: '重量用每個動作最後完成的那一組，組數、次數和休息照原本的。',
  client: {
    text: {
      planTitle: '課表：{title}',
      planUntitled: '今天的課表',
      planCount: '共 {n} 個動作、{sets} 組',
      planNote: '教練提醒：{note}',
      planLink: '點開照著練，練完按「產生回報給教練」傳回來：\n{url}',
      reportTitle: '課表回報：{title}',
      reportUntitled: '課表回報',
      reportExercise: '{name} {done}/{sets} 組',
      setsWeight: '{weight}kg {reps} 下',
      setsBody: '{reps} 下',
      repsJoin: '、',
      setsJoin: '，',
      reportDone: '完成 {done}/{sets} 組',
      reportPlanned: '預定總訓練量 {n} kg',
      reportActual: '實際總訓練量 {n} kg（差 {diff} kg）',
      unweighted: '徒手或沒填重量的組不計入：{names}',
      namesJoin: '、',
      reportLink: '看每一組的對照，並排下一次：\n{url}',
    },
    samples: [
      {
        title: '下肢基礎訓練',
        note: '先暖身 5 分鐘，每一下都放慢，膝蓋朝腳尖方向。',
        text: '深蹲 4x8 60kg 休90\n羅馬尼亞硬舉 3x10 50kg 休90\n徒手弓箭步 3x12 休60\n站姿提踵 3x15 20kg 休45',
      },
      {
        title: '上肢推拉訓練',
        note: '最後兩下有點吃力的重量就好，肩膀不要聳起來。',
        text: '啞鈴臥推 3x10 17.5kg 休60\n滑輪下拉 3x10 35kg 休60\n啞鈴肩推 3x10 10kg 休60\n坐姿划船 3x12 30kg 休60\n伏地挺身 2x12 休60',
      },
    ],
    parsed: '整理好 {n} 個動作。',
    parsedPending: '有 {n} 行待確認，請補填或刪除。',
    parsedHeaders: '已略過 {n} 行標題。',
    nothingToParse: '還沒有內容，先貼上課表或載入範例。',
    pasteTooLong: '貼上的內容有 {n} 行，一次最多整理 {max} 行，請只留今天的課表。',
    sampleLoaded: '已載入範例，每一格都能改。',
    rowDeleted: '已刪除「{name}」。',
    unnamed: '未命名的動作',
    draftRestored: '已帶回上次編到一半的課表。',
    clearDraft: '清空重來',
    cleared: '已清空。',
    blank: '這是空白課表，從這裡開始排。',
    blankUndo: '帶回我之前編的課表',
    fromReport: '已帶入這次的重量，改好再產生連結。',
    textChanged: '文字改過了，按「整理課表」才會更新下面的內容。',
    movedToNote: '已移到教練提醒。',
    pending: '待確認，看不懂的原文：{source}',
    rowName: '第 {n} 個動作的名稱',
    rowSets: '第 {n} 個動作的組數',
    rowReps: '第 {n} 個動作的次數',
    rowWeight: '第 {n} 個動作的重量，單位公斤',
    rowRest: '第 {n} 個動作的休息秒數',
    rowUp: '把第 {n} 個動作往上移',
    rowDown: '把第 {n} 個動作往下移',
    rowDelete: '刪除第 {n} 個動作',
    errors: {
      empty: '課表還沒有動作，先貼上課表並按「整理課表」。',
      tooMany: '現在有 {n} 個動作，一份課表最多 {max} 個，請刪掉 {over} 個。',
      pending: '第 {row} 個動作還是待確認，請補填或刪除。',
      name: '第 {row} 個動作要填名稱。',
      sets: '第 {row} 個動作的組數要填 1 到 {max} 的整數。',
      setsMax: '第 {row} 個動作有 {n} 組，每個動作最多 {max} 組。',
      reps: '第 {row} 個動作的次數要填 1 到 {max} 的整數。',
      weight: '第 {row} 個動作的重量要填 0 到 {max} 的數字，最多兩位小數；徒手就留空。',
      rest: '第 {row} 個動作的休息要填 0 到 {max} 的整數秒數；不計時就留空。',
    },
    moreErrors: '還有 {n} 個地方要改。',
    linkTooLong: '內容太長，連結會到 {n} 個字元，超過上限 {max}，在 LINE 裡可能打不開。請縮短教練提醒或動作名稱。',
    planUntitled: '照著練，一次一個動作',
    reportUntitled: '這次練的結果',
    exercisePosition: '動作 {i}／{n}',
    setPosition: '第 {i}／{n} 組',
    exerciseDone: '{n} 組都完成了',
    targetReps: '{n} 下',
    targetWeight: '{n} kg',
    targetNoWeight: '徒手或自己抓重量',
    targetRest: '休息 {n} 秒',
    setLabel: '第 {n} 組',
    setWeight: '第 {n} 組的重量，單位公斤',
    setReps: '第 {n} 組的次數',
    setDone: '把第 {n} 組標記為完成',
    setUndo: '取消第 {n} 組的完成',
    kg: 'kg',
    reps: '下',
    goNext: '下一個動作：{name}',
    seeResult: '看今天的成果',
    badWeight: '重量要填 0 到 {max} 的數字，最多兩位小數；徒手就留空。',
    badReps: '次數要填 0 到 {max} 的整數。',
    resting: '休息中，接著第 {n} 組',
    restOver: '休息結束，開始第 {n} 組',
    overviewItem: '{name}，完成 {done}/{sets} 組',
    overviewCount: '{done}/{sets} 組',
    progressRestored: '已帶回上次的進度，完成 {done}/{sets} 組。',
    restarted: '紀錄已清掉。',
    allDone: '全部完成！',
    partlyDone: '目前的成果',
    setsDone: '{done}/{sets} 組',
    kgValue: '{n} kg',
    unweighted: '徒手或沒填重量的組不計入總訓練量：{names}',
    notDone: '沒做',
    setValue: '{weight} kg × {reps}',
    setValueBody: '{reps} 下',
  },
};

export default defineToolI18n<Strings>({ 'zh-TW': zh });
