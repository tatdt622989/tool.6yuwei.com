# 套件管理從 npm 改成 pnpm

紀錄日期：2026-12-23（台北時間）。使用版本：`pnpm@12.30.1`。

**結果**：只放一份專案時，實際占用從 498.86 MiB 變成 491.94 MiB，只少 6.92 MiB（1.4%）。同一台機器放兩份時，從 997.73 MiB 變成 505.49 MiB，少 492.24 MiB（49%）。網站輸出不變。正式環境還沒有實測，見第 9 節。

## 1. 改之前（動手前的紀錄）

| 項目 | 值 |
| --- | --- |
| 鎖定檔 | `package-lock.json`（lockfileVersion 3） |
| Node / npm | v24.24.0 / 11.21.3 |
| 改之前的 commit | `87a34c4df8830c61e3e51cb0f6fb3124760fb317` |
| `npm ci` 後的 node_modules | 523,087,872 位元組 = 498.86 MiB（23,783 個檔案） |
| `npm test` | 169 個檔案、3997 項全部通過 |
| `npm run check` | 0 errors、0 warnings、11 hints |
| `npm run build` | 458 頁 HTML，dist 共 1680 個檔案 |
| `npm run check:index` | 通過 |

## 2. 為什麼是 12.30.1

- 紀錄當天的最新穩定版（2026-12-17 發布），支援專案用的 Node 24。
- pnpm 10 和 11 的安全更新都只到 2027-04-30（https://endoflife.date/pnpm），選 12 可以少升級一次。
- 在專案內執行 `pnpm -v` 得到 `12.30.1`。用 pnpm 11.29.1 執行時，也會自動改用 12.30.1。

`pnpm-lock.yaml` 開頭有一段記錄 pnpm 自己的版本。以後升級 pnpm 要改 `packageManager`、重跑 `pnpm install`，兩個檔案一起 commit。

## 3. 新舊鎖定檔比對

`pnpm import` 從 `package-lock.json` 產生，再逐項比對名稱、版本與完整性雜湊。

- 直接依賴：原有 22 個，版本不同 **0 項**。
- 間接依賴：新增 **0 項**、移除 **0 項**、版本不同 **0 項**。兩邊都是相同的 429 個「套件@版本」，雜湊全部相同。
- 套件之間的接法有差異的如下，都只影響 wasm32-wasi 平台的選用套件，一般的 Linux、macOS、Windows 不會安裝：
  - `@astrojs/compiler-binding-wasm32-wasi@0.5.2` 用的 `@napi-rs/wasm-runtime` 從 1.2.6 變成 1.2.7。它要求 `^1.2.5`，兩版原本就都在鎖定檔裡，pnpm 選了較新的。
  - `@napi-rs/wasm-runtime` 1.2.6 與 1.2.7 的同儕依賴 `@emnapi/core`、`@emnapi/runtime`，改成跟著使用它的套件走。npm 是拿攤平後最上層的那一版。

安裝時 npm 顯示 344 個套件、pnpm 顯示 342 個，因為 npm 會把部分相同版本重複放在不同位置。

## 4. 覆寫與設定

- npm 的 `overrides`：無。
- `.npmrc`：無。
- `pnpm-workspace.yaml` 是新增的，只放下面三項設定，不是 monorepo。沒有 `shamefullyHoist`、`nodeLinker: hoisted` 或自訂的 `publicHoistPattern`。

**`packageExtensions`**：`@astrojs/astro2tsx@0.1.3`（`@astrojs/check` 帶進來的）需要 `@emnapi/runtime`，卻沒有宣告。npm 攤平後剛好給它 1.11.3；pnpm 會補成 2.0.0-beta.2，和它的 `@emnapi/core` 1.11.3 對不上，`astro check` 會直接當掉。這裡替它補上原鎖定檔的 1.11.3，並用 `pnpm why @emnapi/runtime` 確認。之後升級 `@astrojs/check` 時，可以試著拿掉。

**`allowBuilds`**：沒有套件需要執行安裝腳本，允許清單是空的。

| 套件 | 設定 | 原因 |
| --- | --- | --- |
| `fsevents` 2.3.3 | `false` | 只在 macOS 安裝。原鎖定檔標示它有安裝腳本，但套件裡已附 x64 與 arm64 的執行檔，不需要編譯。用 `--os=darwin` 分別裝過兩種架構，沒有警告 |

**`networkConcurrency: 4`**：限制同時下載的數量，減少安裝時的記憶體。套件庫是空的時候，pnpm 預設會用到約 900 MiB，在記憶體上限 1 GiB 的環境有機會被系統中止，而且只留下「Command failed」、沒有其他錯誤訊息。Linux x64、4 核心，每種各量 2 到 3 次：

| 安裝方式（快取全空） | 匿名記憶體尖峰 | 時間 |
| --- | --- | --- |
| `npm ci` | 415–418 MiB | 約 10 秒 |
| pnpm 預設 | 870–883 MiB | 2.4–4.1 秒 |
| pnpm，`networkConcurrency: 4` | 555–600 MiB | 5.7 秒 |

乾淨安裝沒有「安裝腳本被略過」的警告，也沒有開啟 `dangerouslyAllowAllBuilds`。

## 5. 補上的直接依賴

原本沒宣告，靠 npm 攤平才找得到。都放在 `devDependencies`，版本與原鎖定檔相同。

| 套件 | 版本 | 引用位置 |
| --- | --- | --- |
| `sharp` | 0.35.5 | `scripts/og-images.mjs`、`og-crush-simulator.mjs`、`og-earthquake-simulator.mjs`、`og-liquid-nitrogen.mjs`、`og-shredder-simulator.mjs`、`og-vacuum-chamber.mjs`、`og-youtuber-gacha.mjs` |
| `vite` | 8.3.8 | `scripts/search-vectors.mjs` |

實際跑過 `pnpm run og bmi-calculator`，產生 3 張圖。`search-vectors.mjs` 需要 Ollama，只驗證了它用到的 `vite` 功能可以載入。

## 6. 指令替換

執行用的指令都已改成 pnpm：`.github/workflows/`、`Dockerfile`、`README.md`、`CONTRIBUTING.md`、`docs/i18n.md`、PR 範本，以及腳本的說明與錯誤訊息。兩個測試檔只改了註解和失敗時的提示文字（`src/tools/og-images.test.ts`、`src/tools/invoice-lottery/logic.test.ts`），檢查內容沒動。

- **參數**：原本唯一帶 `--` 的是 `update:youtubers -- --region JP --discover`，現在寫成 `pnpm run update:youtubers --region JP --discover`。兩種寫法傳進腳本的參數相同。pnpm 若照舊多寫 `--`，腳本會報錯。
- **pre／post 腳本**：`package.json` 沒有這類腳本（`preview` 是一般指令）。
- **`indexnow.yml`**：加上 `package-manager-cache: false`。`setup-node@v5` 看到 `packageManager` 會自動找 pnpm 開快取，但這個流程沒有安裝 pnpm，不關掉會失敗。
- **`update-invoice.yml`**：不再用快取，抓到新一期號碼時才安裝 pnpm。`setup-node@v5` 結束時會存快取，沒安裝過套件就找不到套件庫，會讓整個流程失敗。

用 `git grep -nE "npm ci|npm install|npm run|npx|package-lock\.json"` 搜尋（`pnpm run`、`pnpm install` 也會被比對到，已排除），保留的有：

| 位置 | 內容 | 保留原因 |
| --- | --- | --- |
| `Dockerfile` | `npm install --global …` | 用來取得 pnpm，版本讀自 `package.json` |
| `README.md`、`CONTRIBUTING.md` | `npm install --global pnpm` | 教還沒有 pnpm 的人安裝 |
| `src/tools/markdown-preview/logic.ts`（3 處） | `npm install` | Markdown 工具的範例文字，會顯示在頁面上 |
| `docs/pnpm-migration.md` | 多處 | 本紀錄 |

## 7. 驗證結果

把這次的修改做成一個 commit，重新 clone 到空資料夾，用空的套件庫執行：

| 指令 | 結束碼 | 結果 |
| --- | --- | --- |
| `pnpm install --frozen-lockfile` | 0 | `git status --porcelain` 沒有輸出 |
| `pnpm test` | 0 | 3997 項通過 |
| `pnpm run check` | 0 | 0 errors、0 warnings、11 hints |
| `pnpm run build` | 0 | 458 頁 |
| `pnpm run check:index` | 0 | 通過 |

**輸出比對**（npm 與 pnpm 各建置一次）：

- HTML 少 0 頁、多 0 頁，458 頁的內容逐位元組相同。
- sitemap 的 911 筆網址相同。
- dist 的 1680 個檔案清單相同，包含 JS、CSS、字型、WASM。
- 內容不同的只有 4 個 `tools.json`，差異是 `updated` 建置時間。npm 自己連續建置兩次，也是這 4 個檔不同。

**瀏覽器抽查**（Chrome，寬度 390 與 1280，npm 版與 pnpm 版跑同一套操作）：

| 頁面 | 操作與結果 |
| --- | --- |
| 首頁 | 搜尋「抽籤」，找到抽籤工具 |
| 交換禮物抽籤 | 用範例名單抽籤，產生 6 個人的連結 |
| 尾牙抽獎程式 | 用範例名單抽出 1 位 |
| YouTuber 抽卡（3D） | 開一包，抽到 1 張卡，圖鑑變成 1／1089 |
| PDF 合併 | 合併 2 個範例檔，下載 5 頁的 PDF |
| HEIC 轉 JPG | 轉出 1280×854 的 JPG，兩版檔案雜湊相同 |
| QR Code 產生器 | 下載 PNG，兩版檔案雜湊相同 |

兩版的主控台都沒有錯誤。截圖比對：尾牙抽獎與 QR Code 有幾張差 2 到 61 個像素，抽卡頁因為卡包持續飄動，差 1.4% 到 3.8%，拿 npm 版自己拍兩次也差 0.7% 到 3.5%；其餘頁面沒有差異。

## 8. 磁碟空間

1 MiB = 1,048,576 位元組。檔案系統是 ext4，套件庫和專案在同一個檔案系統。pnpm 使用硬連結，ext4 沒有寫入時複製，所以 `du` 不會高估。工具是 GNU du 9.7，同一次執行裡硬連結只算一次。

| 項目 | 位元組 | MiB |
| --- | ---: | ---: |
| 改之前的 node_modules | 523,087,872 | 498.86 |
| 改之後的 node_modules（單獨量） | 505,171,968 | 481.77 |
| 全新的 pnpm 套件庫（單獨量） | 501,657,600 | 478.42 |
| **一份：改之後的 node_modules 加套件庫** | 515,833,856 | **491.94** |
| **兩份：npm 各裝一份** | 1,046,196,224 | **997.73** |
| **兩份：pnpm 共用套件庫** | 530,046,976 | **505.49** |

- 一份少 6.92 MiB；兩份少 492.24 MiB。pnpm 每多一份只多約 13.55 MiB。
- node_modules 和套件庫大多是同一批檔案，不能把單獨量的兩個數字相加，也不能只拿 481.77 MiB 說省了多少。
- 專案若和套件庫放在不同的檔案系統，pnpm 會改用完整複製，就省不到這些空間。
- 下載快取不在上表：npm 是 152.43 MiB，pnpm 是 44.87 MiB，都是每台機器一份。

指令（`n1`、`n2`、`p1`、`p2` 是四份新的 clone，前兩份是改之前的 commit）：

```bash
export npm_config_cache=$PWD/npm-cache XDG_CACHE_HOME=$PWD/xdg-cache pnpm_config_store_dir=$PWD/store
(cd n1 && npm ci); (cd n2 && npm ci)
(cd p1 && pnpm install --frozen-lockfile); (cd p2 && pnpm install --frozen-lockfile)

du -s  --block-size=1 n1/node_modules                         # 改之前
du -s  --block-size=1 p1/node_modules                         # 改之後，單獨量
du -s  --block-size=1 store                                   # 套件庫，單獨量
du -sc --block-size=1 p1/node_modules store                   # 一份加套件庫
du -sc --block-size=1 n1/node_modules n2/node_modules         # npm 兩份
du -sc --block-size=1 p1/node_modules p2/node_modules store   # pnpm 兩份加套件庫
findmnt -no FSTYPE,TARGET -T store                            # 檔案系統
```

## 9. 各環境的支援狀況

### 正式部署（Coolify）：無法確認

- 從專案檔案看到的：push 到 `main` 會觸發 Coolify 部署，用 `Dockerfile` 建置。基底是 `node:24-alpine`，沒有固定小版本。原本寫死 `npm ci` 與 `package-lock.json`，這次已經改掉。
- 已經做的：下載 2026-12-16 版的官方 `node:24-alpine` 映像檔，用裡面的 Node v24.24.0（musl）照 `Dockerfile` 逐步執行。安裝、測試、建置、收錄檢查都是 0，輸出和 npm 版相同。因為沒有容器，pnpm 會誤認成 glibc，所以手動加了 `--libc=musl`。這不等於跑過 `docker build`。
- 還缺的：
  - 在真正的 Docker 執行一次 `docker build .`。
  - 確認 Coolify 的建置方式是 Dockerfile，而且沒有另外填安裝或建置指令。
  - 部署主機的規格與快取的映像檔版本：未知。

### GitHub Actions：無法確認

- `ci.yml` 與 `update-invoice.yml` 改用 `pnpm/action-setup@v6`（目前指到 v6.1.1）安裝 pnpm。這裡不能執行 Actions，所以沒有實測。
- 開 PR 就會跑 `ci.yml`。`update-invoice.yml` 只有抓到新一期號碼時才會走到安裝步驟，下一次排程是 2027-01-25。

## 10. 還原方式

```bash
git revert <這次的 commit>
rm -rf node_modules
npm ci
npm run build
```

已在另一個乾淨資料夾實際還原一次：`npm ci`、`npm test`、`npm run check`、`npm run build` 都是 0，輸出 458 頁，和改之前相同。已經上線的話，還原的 commit 推到 `main` 會再觸發一次部署。

## 11. 上線前要做

1. 開 PR，確認 GitHub Actions 的 CI 通過。
2. 在有 Docker 的機器執行 `docker build .`。
3. 確認 Coolify 用的是 Dockerfile，沒有自訂的 npm 指令。
4. 合併到 `main` 就會自動部署。
5. 每個人自己的副本先刪掉 `node_modules`，再執行 `pnpm install`。
