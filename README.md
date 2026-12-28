# 隨手 — tool.6yuwei.com

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)

**English** · Free, privacy-first online tools at **https://tool.6yuwei.com** (中文), [/en/](https://tool.6yuwei.com/en/) and [/ja/](https://tool.6yuwei.com/ja/). Every tool runs entirely in your browser: no sign-up, no uploads, no backend. This repository is the complete source of the site, so you can verify that claim yourself. Built with Astro (static output), vanilla TypeScript and Vitest; served by nginx. Each tool lives in `src/tools/<slug>/` (`logic.ts` + tests, `Tool.astro`, localized `meta*.ts`). Issues and pull requests are welcome; see [CONTRIBUTING.md](CONTRIBUTING.md). Copyright (C) 2026 6yuwei, licensed under [AGPL-3.0-only](LICENSE) with [additional terms](ADDITIONAL-TERMS.md): any site or app built from this code must show a visible "Based on tool.6yuwei.com" link on every page. The 隨手 / Suishou Tools name and logo are not covered by the license (see [License and trademarks](#license-and-trademarks-english)).

**日本語** · ブラウザだけで動く無料オンラインツール集です。登録不要・データ送信なし。サイトのソースコードをすべて公開しているので、データが外部に送られていないことを誰でも確認できます。ライセンスは [AGPL-3.0](LICENSE) と[追加条項](ADDITIONAL-TERMS.md)です。

---

免費線上實用工具網站，品牌名「隨手」。設計為固定亮色（不跟系統深色模式）：白底、淺灰區塊、單一珊瑚橘強調色；每個工具在 `meta.ts` 的 `icon` 欄位指定一個 [Lucide](https://lucide.dev/icons) 線條圖示，建置時渲染成 SVG。色彩全部定義在 `src/styles/global.css` 的 CSS 變數。Astro 靜態輸出，每個工具一個預先渲染的 SEO 頁面，工具邏輯全部在瀏覽器執行（無後端、無資料上傳）。

## 開發

套件管理用 [pnpm](https://pnpm.io/)，版本寫在 `package.json` 的 `packageManager`，Node 用 24。還沒有 pnpm 就先執行 `npm install --global pnpm`，之後在專案裡會自動改用指定的版本。以前用 npm 裝過的副本，先刪掉 `node_modules` 再裝。

```bash
pnpm install
pnpm run dev      # http://localhost:4321
pnpm test         # vitest：每個工具的 logic.test.ts
pnpm run check    # astro / TypeScript 型別檢查
pnpm run build    # 輸出 dist/
pnpm run preview
```

傳參數給腳本時直接接在後面，不要像 npm 那樣多加 `--`，例如 `pnpm run og bmi-calculator`。安裝設定在 `pnpm-workspace.yaml`，原因與還原方式見 [`docs/pnpm-migration.md`](docs/pnpm-migration.md)。

## 新增一個工具

在 `src/tools/<slug>/` 建立四個檔案即可，registry 會自動掃描，首頁、分類頁、sitemap、相關工具、`tools.json` 都會自動更新：

| 檔案 | 內容 |
| --- | --- |
| `meta.ts` | `defineTool({...})`：名稱、Lucide 圖示 `icon`、SEO 標題與描述、關鍵字、使用步驟、說明文章 `sections`、`faq`、`related` |
| `logic.ts` | 純函式，不碰 DOM |
| `logic.test.ts` | vitest 測試 |
| `Tool.astro` | 介面 + `<script>`，使用 `src/styles/global.css` 的共用元件樣式 |

參考實作：`src/tools/word-counter/`、`src/tools/bmi-calculator/`、`src/tools/password-generator/`。slug 不可與 `about`、`contact`、`privacy`、`terms`、`category`、`convert`、`app`、`en`、`ja` 等保留路徑重複（build 時會檢查）。

新增或改名工具後，執行 `pnpm run build && pnpm run og` 產生分享圖，並把 `public/og/` 一起 commit（漏了會讓 `og-images.test.ts` 失敗）。

## 多語系（zh-TW / en / ja / es）

- 繁體中文是預設語系，網址維持在根目錄（`/<slug>/`）；英文在 `/en/<slug>/`、日文在 `/ja/<slug>/`、西班牙文（拉丁美洲用語）在 `/es/<slug>/`，slug 共用。西班牙文目前有交換禮物（`gift-exchange`）、交換禮物遊戲（`gift-exchange-game`）、刮刮卡（`scratch-card`）、Muse 邀請碼（`muse-invite-code`）、轉盤（`spin-wheel`）、抽籤（`random-picker`）、賓果（`bingo`）、倒數計時器（`countdown-timer`）和線上吹蠟燭（`birthday-candles`）；瀏覽器偏好西班牙文的訪客在其他語系的頁面上，若該頁有西文版，標頭下方會出現「Ver esta página en español」提示（關掉後記在 localStorage），工具裡的語系資料表（預設值、範例）用 `LocaleTable`，沒有 es 的工具不必補 es 資料。
- 工具在某語系存在 ⇔ 資料夾裡有該語系的 meta：`meta.ts`（zh-TW）、`meta.en.ts`、`meta.ja.ts`。可以只有其中任意組合（台灣限定工具只有 `meta.ts`；英文或日文限定工具可以沒有 `meta.ts`）。
- 介面字串放在工具資料夾的 `i18n.ts`（`defineToolI18n`），`Tool.astro` 接收 `locale` prop，前端 script 用 `readI18n()` 讀取字串，同一份 script 服務所有語系。
- 網站外框字串在 `src/i18n/ui.ts`，品牌名稱在 `src/config/site.ts` 的 `brands`，分類文案在 `src/config/categories.ts`。
- 頁面由 `src/views/*View.astro` 依語系渲染，`src/pages/`、`src/pages/en/`、`src/pages/ja/` 只是薄薄的路由。
- SEO：每頁輸出 `hreflang`（含 `x-default` → 中文版）、各語系 canonical、JSON-LD `inLanguage`；sitemap 以 `xhtml:link` 標示對應語系。
- 每個語系有自己的 `/en/tools.json`、`/en/manifest.webmanifest`、`/en/404/`（nginx 依路徑回應對應語系 404）。`/convert/` 換算頁目前只有中文。
- 完整做法與檢查清單：[`docs/i18n.md`](docs/i18n.md)。

## SEO 設計

- 每個工具頁：獨立 `<title>` / description / canonical / OG / Twitter Card，JSON-LD 含 `WebApplication`、`BreadcrumbList`、`FAQPage`。
- 分享圖：每個工具、每種語系各一張 `public/og/<locale>/<slug>.png`（1200×630），其他頁面用該語系的 `default.png`。由 `scripts/og-images.mjs` 讀取 build 出的 `tools.json`，在本機 Chrome 用系統字型排版截圖；Docker 映像檔沒有中日文字型，所以圖片預先產生後進版控。
- 工具下方有使用步驟、說明文章與 FAQ。
- 內部連結：麵包屑、分類頁、側欄同類工具、「你可能也需要」相關工具。
- 首頁有 `WebSite` + `SearchAction`（`/?q=` 會直接篩選工具）與 `ItemList`。
- `@astrojs/sitemap` 產生兩份 sitemap：`/sitemap-index.xml` 只列 Google 可收錄的頁面，`/robots.txt` 指向它；`/sitemap-all-index.xml` 列出全部頁面，給 Bing Webmaster Tools 等其他搜尋引擎。
- Google 收錄範圍是 `src/config/google-index.ts` 的白名單 `GOOGLE_INDEX`（完整路徑，含語系前綴）。不在名單上的頁面（包括新工具）輸出 `<meta name="googlebot" content="noindex, follow">`，只有 Googlebot 會讀這個標籤，其他搜尋引擎照常收錄；頁面、網址與內部連結都不變。這些頁面不列入 Google 用的 `sitemap-0.xml`，Google 可收錄頁面的 `hreflang` 也不會指向它們。新工具有人實際使用後，再加進名單。
- `/sitemap-index.xml` 另外列出 `/sitemap-google-recrawl.xml`：所有被排除的頁面，`lastmod` 是開始 noindex 的日期，讓 Google 重新抓取、看到 noindex。Search Console 顯示這些頁面都在那之後被爬過，就可以拿掉（`customSitemaps` 與 astro.config.mjs 裡的 `googleRecrawl`）。
- `pnpm run build && pnpm run check:index` 檢查 dist：兩份 sitemap、googlebot 標籤、canonical、hreflang 與 JSON-LD 彼此一致，並列出站內失效連結。Docker build 也會跑這一步，失敗就不產出映像檔。
- IndexNow：`public/24e40f59c703cab5bba31384a25a347b.txt` 是金鑰檔，`scripts/indexnow.mjs` 把改過的網址送給 IndexNow（Bing、Yandex、Naver 等；Bing 的索引也供 Yahoo 奇摩等搜尋使用）。push 到 main 且改到 `src/tools/<slug>/` 時，GitHub Action `.github/workflows/indexnow.yml` 等 10 分鐘讓 Coolify 部署完，再送出這些工具的所有語系網址。網址取自線上的 `/sitemap-all-index.xml`，還沒上線的頁面不會送出。手動送：`node scripts/indexnow.mjs <slug…｜/路徑/…｜--all> [--dry-run]`，或在 GitHub Actions 手動執行。
- 純靜態 HTML、無框架 runtime、系統字型，Core Web Vitals 友善。

## 自架

附 `Dockerfile`（Node build → nginx 服務靜態檔）與 `compose.yaml`，`docker compose up -d --build` 即可，容器在 port 80 提供服務。所有變數都是選填，**在 build 時寫進靜態 HTML**（Compose 透過 `build.args` 傳入），修改後需要重新 build。Build 階段會先跑 `pnpm test`，測試失敗就不會產出映像檔。

| 變數 | 說明 |
| --- | --- |
| `PUBLIC_GA_ID` | GA4 評估 ID `G-XXXXXXX`，不設定就不載入 GA |
| `PUBLIC_GSC_VERIFICATION` | Google Search Console HTML 標記驗證碼 |
| `PUBLIC_CONTACT_EMAIL` | 顯示在 `/contact/` 的聯絡信箱 |
| `PUBLIC_LIVE_API` | 賓果機「讓大家用手機領卡」的伺服器，不設定就是 `https://live.6yuwei.com` |

賓果機只有「讓大家用手機領卡」需要伺服器：發卡、抽號、判定誰中獎，讓手機和大螢幕同步。伺服器不在這個儲存庫，連不上時抽號機和紙卡照常能用。只存號碼、卡片和瀏覽器隨機代號的指紋，開始玩之後一天沒有動靜就刪除，還沒開始的留 7 天。

## 統一發票中獎號碼更新

號碼存在 `src/tools/invoice-lottery/data.json`（保留最近 12 期），由 `pnpm run update:invoice`（`scripts/update-invoice.mjs`）從財政部 `invoice.etax.nat.gov.tw` 抓取、驗證後寫入；解析失敗時不寫檔並回傳錯誤碼。GitHub Action `.github/workflows/update-invoice.yml` 在單數月 25–27 日台北時間 19:00 自動執行，有變動就 commit 回 `main`，也可手動觸發。

## YouTuber 抽卡頻道資料

兩個卡池各自一個檔：中文頁抽台灣頻道（`src/tools/youtuber-gacha/data.json`），日文頁抽日本頻道（`data.jp.json`），由 `pnpm run update:youtubers`（`scripts/update-youtubers.mjs`）透過 YouTube Data API v3 更新，需要環境變數 `YOUTUBE_API_KEY`。預設重新抓取兩個卡池已收錄頻道的訂閱數（每 50 個頻道 1 單位額度）；加上 `--region TW --discover`（或 `JP`）會再從該地區的熱門影片、頻道搜尋與精選頻道找新頻道（`--budget` 限制額度）。只收國家設定為該地區、公開訂閱數 1 萬以上的創作者頻道，基本篩選規則在 `channels.ts`；另有一份不進 repo 的本機設定檔（`YOUTUBE_GACHA_RULES`，預設 `~/.config/yt-topic-research/youtuber-gacha-rules.json`），沒有它腳本會拒絕執行。YouTube API 政策要求儲存的統計數字至少每 30 天更新：每月 1 日在本機手動執行一次（不放自動排程，金鑰只留在本機），跑完測試、重做分享預覽圖後再 commit。`--ids UC…` 可以指定要加入的頻道（仍要通過所有篩選）。

分享預覽圖（`public/og/<locale>/youtuber-gacha.png`）是用本機預覽裡真正的 3D 卡包截圖做的，`pnpm run og` 會跳過這個工具。要重做時，先清空 AdSense 變數 build 並開 `astro preview`，再跑 `node scripts/og-youtuber-gacha.mjs`。

### 還沒公開的工具

做好但還不能上線的工具列在 `src/config/unreleased.ts`。

- 正式網站由 `Dockerfile` 建置，裡面固定設了 `LIVE_SITE=1`。這樣建出來的網站沒有它的頁面、相關工具連結、站內搜尋、sitemap 和資料檔；如果有哪一頁還提到它，build 會失敗，不會上線。
- 在自己的電腦、CI 跑 `pnpm run build` 或 `pnpm run dev`，都看得到這些工具，方便試玩和測試。所以不要把這樣建出來的 `dist/` 直接放上正式網站。
- 要看正式網站會長怎樣：`LIVE_SITE=1 pnpm run build && pnpm run preview`。

### 「誰的訂閱比較多」（還沒公開）

YouTube 的[開發人員政策指南](https://developers.google.com/youtube/terms/developer-policies-guide)要求不要把頻道成績做成比較或競爭的遊戲，沒有說猜訂閱數算不算，所以要等 YouTube 書面回覆，或由站長決定，才能公開。公開的步驟：

1. 刪掉 `src/config/unreleased.ts` 的那一行，和 `src/tools/youtuber-higher-lower/logic.test.ts` 裡「stays offline」那個測試。
2. 把 `src/pages/privacy.astro` 的生效日改成公開當天。
3. 到 AdSense 的自動廣告設定排除 `/youtuber-gacha/`。抽卡結果下方會多一題二選一，側欄廣告會自動移到頁尾旁邊，但自動廣告的位置程式管不到。
4. 執行 `pnpm run update:youtubers` 和 `pnpm run build`，把 `data.json` 和 `public/data/youtuber-higher-lower/` 一起 commit。公開之前，在本機 build 產生的題目檔不用 commit。

題目檔是 `public/data/youtuber-higher-lower/<日期>.json`，由 `scripts/daily-higher-lower.mjs` 從 `data.json` 產生，`pnpm run build` 和 `pnpm run update:youtubers` 都會執行。日期是亂數種子，一次產生到資料日期後第 30 天為止；已經有檔案的日期不會重寫，所以新檔案要跟 `data.json` 一起 commit，不然下次更新資料後，同一天的題目會變。資料滿 30 天的檔案會在建置時刪除（YouTube API 政策：未經頻道主授權，訂閱數最多存 30 天）。

資料超過 30 天沒更新，頁面就會顯示「資料更新中」。每月 1 日更新並上線，題目剛好接得上；晚一天就會缺一天。

這一頁用 `noAds: true` 關掉所有廣告。拿掉它之前要先改版面，因為側欄廣告和自動廣告會出現在作答區旁邊。

## 站內搜尋（語意搜尋）

首頁搜尋框與搜尋視窗先比對關鍵字；結果少於 4 個時，再補上意思相近的工具，例如「買房子每個月要繳多少」會找到房貸計算機。全部在瀏覽器裡計算，搜尋內容不會送出；資料檔（每種語言約 1 MB）在開始打字時才載入，瀏覽器開啟省流量模式時不載入，只用關鍵字。

- `src/search/semantic.ts`：斷詞、算向量、排序（純函式）；`client.ts`：載入資料，給兩個搜尋介面共用。
- `src/search/data/phrases.<locale>.json`：每個工具的情境說法，可以直接手動增修。新工具沒有也能搜尋，加幾句會準很多。
- `src/search/data/<locale>.bin`：詞向量，由 [bge-m3](https://huggingface.co/BAAI/bge-m3)（MIT）產生。平常不用重做；累積很多新詞時，在裝有 Ollama 的 Mac 執行 `node scripts/search-vectors.mjs <bge-m3 的 tokenizer.json>`（約 12 分鐘）。

## 目錄

```
src/
  config/      site.ts（網站 / 品牌 brands / GA 設定，讀環境變數）、categories.ts（各語系分類文案）
  i18n/        locales.ts、ui.ts（外框字串）、format.ts、tool.ts / client.ts（工具字串）、alternates.ts（hreflang）
  tools/       registry.ts + registry-core.ts（自動註冊、語系判斷）、components.ts、types.ts、<slug>/
  search/      站內語意搜尋與詞向量資料
  lib/         client.ts（瀏覽器 helper）、format.ts、seo.ts（JSON-LD）、feeds.ts（tools.json / manifest）
  components/  ToolCard、SiteHeader（含語言切換）、SiteFooter、Breadcrumbs、SearchDialog
  layouts/     BaseLayout（head / SEO / hreflang）、ProseLayout
  views/       HomeView、ToolView、CategoryView、NotFoundView、AppView（依 locale 渲染）
  pages/       index、[slug]（工具頁）、category/[id]、about、privacy、terms、contact、app、convert/、
               robots.txt、tools.json、manifest.webmanifest；en/、ja/ 為各語系路由
docs/i18n.md   多語系做法與工具在地化檢查清單
```

## 開源與授權

Copyright (C) 2026 6yuwei. All rights reserved except as granted by the license below.

- 本專案以 [GNU AGPL-3.0-only](LICENSE) 授權開源：可以自由閱讀、修改、自架，但若把修改後的版本架成網站提供給他人使用，必須同樣以 AGPL-3.0 公開完整原始碼，並保留原作者的版權聲明。
- **署名連結（[附加條款](ADDITIONAL-TERMS.md)）**：依 AGPL 第 7 條，任何用本專案程式碼（全部或部分）架設的網站或 App，都必須在每一頁（例如頁尾）清楚顯示「Based on tool.6yuwei.com by 6yuwei」（可翻譯），且 tool.6yuwei.com 要連到 https://tool.6yuwei.com，不得隱藏或移除。
- 「隨手」、「Suishou Tools」、「隨手ツール」名稱、Logo、網域 tool.6yuwei.com 與 6yuwei 不在 AGPL 授權範圍內。自架衍生站請改用不同名稱與 Logo，也不要讓人誤以為是官方網站或由作者背書。
- 每個工具頁底部的「查看原始碼」連到 `src/tools/<slug>/`，頁尾也有 GitHub 連結。
- 貢獻程式碼前請先看 [CONTRIBUTING.md](CONTRIBUTING.md)。
- 回報安全性問題請見 [SECURITY.md](SECURITY.md)。

### License and trademarks (English)

- The source code is licensed under [AGPL-3.0-only](LICENSE). If you run a modified version as a public website, you must publish its complete source under the same license and keep the original copyright notices.
- **Attribution link ([additional terms](ADDITIONAL-TERMS.md))**: under Section 7 of the AGPL, any website or app built from this code, in whole or in part, must show "Based on tool.6yuwei.com by 6yuwei" (translation allowed) on every page, for example in the footer, with tool.6yuwei.com linking to https://tool.6yuwei.com. It must not be hidden or removed.
- The names "隨手", "Suishou Tools" and "隨手ツール", the logo, the domain tool.6yuwei.com and the name 6yuwei are not licensed under the AGPL. A fork must use a different name and logo, and must not suggest that it is the official site or endorsed by the author.

### ライセンスと商標（日本語）

- ソースコードは [AGPL-3.0-only](LICENSE) で公開しています。改変版を公開サイトとして運営する場合は、同じライセンスで全ソースコードを公開し、原著作者の著作権表示を残してください。
- **クレジットリンク（[追加条項](ADDITIONAL-TERMS.md)）**：AGPL 第 7 条に基づき、このコードを（一部でも）使ったサイトやアプリは、すべてのページ（フッターなど）に「Based on tool.6yuwei.com by 6yuwei」（翻訳可）を表示し、tool.6yuwei.com を https://tool.6yuwei.com へリンクしてください。非表示や削除は認められません。
- 「隨手」「Suishou Tools」「隨手ツール」の名称、ロゴ、ドメイン tool.6yuwei.com、6yuwei の名前は AGPL の対象外です。派生サイトは別の名称とロゴを使い、公式サイトや作者の公認と誤解される表示をしないでください。
