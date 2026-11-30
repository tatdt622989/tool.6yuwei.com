// 主計總處「工業及服務業受僱員工全年總薪資中位數及分布統計」, published each year around late November.
// Update: add a YEARS row (表3, 表4), then replace MEAN and BELOW_MEAN_SHARE (表3), FULL_TIME (表1),
// the group tables (表8) and COUNTIES (表9) below. Table numbers are those of the 114 release.
// https://www.stat.gov.tw/News_Content.aspx?n=2716&s=236912

/** All amounts are in 萬元. */
export interface YearRow {
  year: number;
  roc: number;
  /** D1 to D9 from 表4. */
  d: readonly [number, number, number, number, number, number, number, number, number];
  q1: number;
  q3: number;
}

export interface Quartiles {
  q1: number;
  median: number;
  q3: number;
}

export interface Group extends Quartiles {
  name: string;
}

export const YEARS: readonly YearRow[] = [
  { year: 2014, roc: 103, d: [24.8, 29, 33.8, 39.6, 45.2, 52, 61.2, 75.6, 104.6], q1: 31.1, q3: 67.3 },
  { year: 2015, roc: 104, d: [25.1, 29.4, 34, 39.8, 46, 53, 62.6, 77.7, 108.4], q1: 31.4, q3: 69 },
  { year: 2016, roc: 105, d: [25.3, 29.7, 34.6, 40.2, 46.2, 53, 62.5, 78.3, 108.9], q1: 31.9, q3: 69.4 },
  { year: 2017, roc: 106, d: [26.1, 30.6, 35.3, 41.2, 47.2, 54.5, 64, 80.5, 112.3], q1: 32.8, q3: 71 },
  { year: 2018, roc: 107, d: [27.6, 32.1, 36.9, 42.7, 48.7, 55.7, 65.8, 82.6, 115.8], q1: 34.1, q3: 73.1 },
  { year: 2019, roc: 108, d: [28.7, 33.3, 38.1, 43.6, 49.4, 56.7, 66.7, 83.9, 118.3], q1: 35.4, q3: 74.3 },
  { year: 2020, roc: 109, d: [29.3, 34.1, 38.8, 44.2, 49.8, 57.1, 67.4, 84.8, 119.5], q1: 36, q3: 75 },
  { year: 2021, roc: 110, d: [29.6, 34.2, 39.6, 44.7, 50.8, 58.3, 69.4, 87.9, 123.5], q1: 36.7, q3: 77.5 },
  { year: 2022, roc: 111, d: [30.4, 35.2, 40.3, 45.4, 51.8, 59.4, 71.3, 90.6, 128.1], q1: 37.5, q3: 79.6 },
  { year: 2023, roc: 112, d: [31.6, 36.8, 41.3, 46.5, 52.5, 60.1, 72, 91.7, 127.9], q1: 38.8, q3: 80.5 },
  { year: 2024, roc: 113, d: [33, 38.1, 43.2, 48.7, 54.6, 62.8, 75.3, 95.9, 133.6], q1: 40.6, q3: 84.2 },
  { year: 2025, roc: 114, d: [34.3, 39.5, 44.9, 50.3, 56.6, 64.8, 77.7, 99.2, 137.4], q1: 41.9, q3: 87.1 },
];

export const LATEST = YEARS[YEARS.length - 1];
export const MEAN = 76.1;
export const BELOW_MEAN_SHARE = 69;

/** 表1: Taiwanese full-time employees. */
export const FULL_TIME: Group = { name: '本國籍全時員工', q1: 45, median: 60.2, q3: 93.6 };

// 表8: all employees.
export const GENDERS: readonly Group[] = [
  { name: '男性', q1: 44.2, median: 60.1, q3: 96.5 },
  { name: '女性', q1: 40.5, median: 52.9, q3: 76.8 },
];

export const AGES: readonly Group[] = [
  { name: '未滿 25 歲', q1: 28.7, median: 38.7, q3: 50.1 },
  { name: '25–29 歲', q1: 41.7, median: 53.8, q3: 73.2 },
  { name: '30–39 歲', q1: 44.6, median: 60, q3: 89.1 },
  { name: '40–49 歲', q1: 45.5, median: 63.4, q3: 102.1 },
  { name: '50–64 歲', q1: 44, median: 59.7, q3: 101.3 },
  { name: '65 歲以上', q1: 34.9, median: 45.3, q3: 64.3 },
];

export const EDUCATIONS: readonly Group[] = [
  { name: '國中及以下', q1: 37.2, median: 45.2, q3: 56.9 },
  { name: '高中職', q1: 39.1, median: 49.5, q3: 65.2 },
  { name: '專科及大學', q1: 43.7, median: 60, q3: 91.6 },
  { name: '研究所', q1: 68.1, median: 113, q3: 165.2 },
];

export const FIRM_SIZES: readonly Group[] = [
  { name: '4 人以下公司', q1: 35.1, median: 41.2, q3: 52.8 },
  { name: '5–99 人公司', q1: 39.6, median: 49.4, q3: 66.1 },
  { name: '100–299 人公司', q1: 48, median: 61.2, q3: 89.4 },
  { name: '300–499 人公司', q1: 50.2, median: 65.8, q3: 96.3 },
  { name: '500 人以上公司', q1: 56.1, median: 82.4, q3: 128.3 },
];

export const INDUSTRIES: readonly { label: string; groups: readonly Group[] }[] = [
  {
    label: '服務業',
    groups: [
      { name: '批發業', q1: 41.5, median: 53.8, q3: 79.3 },
      { name: '零售業', q1: 39.7, median: 50.6, q3: 68.9 },
      { name: '運輸及倉儲業', q1: 48.6, median: 70.5, q3: 100.2 },
      { name: '住宿及餐飲業', q1: 34, median: 42.3, q3: 56.5 },
      { name: '出版影音及資通訊業', q1: 59, median: 83.1, q3: 128.8 },
      { name: '金融及保險業', q1: 73.4, median: 112.7, q3: 159 },
      { name: '不動產業', q1: 39.2, median: 53.8, q3: 79.5 },
      { name: '專業科學及技術服務業', q1: 45.5, median: 67.3, q3: 102.2 },
      { name: '支援服務業', q1: 37.1, median: 46.5, q3: 55.1 },
      { name: '教育業（不含小學以上學校）', q1: 34.3, median: 39.6, q3: 49.5 },
      { name: '醫療保健及社會工作服務業', q1: 47.5, median: 64.6, q3: 98.9 },
      { name: '藝術娛樂及休閒服務業', q1: 34.3, median: 42.5, q3: 62.1 },
      { name: '其他服務業', q1: 34.3, median: 39.1, q3: 54.1 },
    ],
  },
  {
    label: '製造業',
    groups: [
      { name: '食品及飼品製造業', q1: 43.7, median: 51.4, q3: 66.2 },
      { name: '飲料及菸草製造業', q1: 48.5, median: 63.9, q3: 93.6 },
      { name: '紡織業', q1: 41.1, median: 48, q3: 60.4 },
      { name: '成衣及服飾品製造業', q1: 36, median: 43.6, q3: 56.9 },
      { name: '皮革毛皮及其製品製造業', q1: 41.6, median: 51.6, q3: 74 },
      { name: '木竹製品製造業', q1: 40.9, median: 46.8, q3: 55.7 },
      { name: '紙漿紙及紙製品製造業', q1: 39.9, median: 47.1, q3: 60.6 },
      { name: '印刷及資料儲存媒體複製業', q1: 39.2, median: 46.6, q3: 58.8 },
      { name: '石油及煤製品製造業', q1: 92.8, median: 121.2, q3: 141.1 },
      { name: '化學材料及肥料製造業', q1: 63.2, median: 89.6, q3: 118.2 },
      { name: '其他化學製品製造業', q1: 49.8, median: 64.3, q3: 90.9 },
      { name: '藥品及醫用化學製品製造業', q1: 47.9, median: 59.8, q3: 82.9 },
      { name: '橡膠製品製造業', q1: 42.2, median: 49.1, q3: 60.9 },
      { name: '塑膠製品製造業', q1: 42.4, median: 50.3, q3: 64.7 },
      { name: '非金屬礦物製品製造業', q1: 43.1, median: 54.4, q3: 71.7 },
      { name: '基本金屬製造業', q1: 50.3, median: 63.7, q3: 89.5 },
      { name: '金屬製品製造業', q1: 40.2, median: 47, q3: 58.5 },
      { name: '電子零組件製造業', q1: 64.9, median: 91.8, q3: 149.4 },
      { name: '電腦電子產品及光學製品製造業', q1: 59, median: 90.9, q3: 141.9 },
      { name: '電力設備及配備製造業', q1: 42.7, median: 55, q3: 83 },
      { name: '機械設備製造業', q1: 41.6, median: 49.8, q3: 69 },
      { name: '汽車及其零件製造業', q1: 47, median: 54, q3: 72.1 },
      { name: '其他運輸工具及其零件製造業', q1: 46.7, median: 56, q3: 76.6 },
      { name: '家具製造業', q1: 36.5, median: 42.1, q3: 47.9 },
      { name: '其他製造業', q1: 44.2, median: 51, q3: 66.5 },
      { name: '產業用機械設備維修及安裝業', q1: 48.7, median: 67.3, q3: 121.9 },
    ],
  },
  {
    label: '其他工業',
    groups: [
      { name: '礦業及土石採取業', q1: 42.2, median: 66.6, q3: 111.3 },
      { name: '電力及燃氣供應業', q1: 83.7, median: 109.4, q3: 141.1 },
      { name: '用水供應及污染整治業', q1: 38, median: 52.5, q3: 72.6 },
      { name: '營建工程業', q1: 37.8, median: 51.6, q3: 77.5 },
    ],
  },
];

/** 表9: medians for Taiwanese full-time employees by workplace county. */
export const COUNTIES: readonly { name: string; median: number }[] = [
  { name: '臺北市', median: 75.6 },
  { name: '新北市', median: 57.3 },
  { name: '基隆市', median: 56.4 },
  { name: '桃園市', median: 63.4 },
  { name: '新竹市', median: 93.9 },
  { name: '新竹縣', median: 76.2 },
  { name: '苗栗縣', median: 61 },
  { name: '臺中市', median: 53.2 },
  { name: '彰化縣', median: 48.3 },
  { name: '南投縣', median: 50.9 },
  { name: '雲林縣', median: 54.8 },
  { name: '嘉義市', median: 50.5 },
  { name: '嘉義縣', median: 51.5 },
  { name: '臺南市', median: 55.3 },
  { name: '高雄市', median: 55.8 },
  { name: '屏東縣', median: 49.1 },
  { name: '宜蘭縣', median: 52.3 },
  { name: '花蓮縣', median: 51.4 },
  { name: '臺東縣', median: 49.1 },
  { name: '澎湖縣', median: 50.1 },
];
