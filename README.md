# QUIZ QUEST - 像素風闖關問答遊戲

這是一套基於 React 建置的 2000 年代街機像素風格問答遊戲，透過 Google Apps Script (GAS) 將 Google Sheets 作為後端資料庫與題目來源。

## 🚀 快速開始 (安裝與啟動)

### 1. 安裝依賴套件

打開終端機，在專案目錄下執行以下指令安裝所需的套件：

```bash
npm install
```

### 2. 環境變數設定

在專案根目錄下會有一個 `.env` 檔案，請填入你的設定檔：

```env
# 你的 Google Apps Script 部署網址 (必要)
REACT_APP_GOOGLE_APP_SCRIPT_URL="https://script.google.com/macros/s/你的部署ID/exec"
VITE_GOOGLE_APP_SCRIPT_URL="https://script.google.com/macros/s/你的部署ID/exec"

# 過關門檻 (需要答對幾題)
REACT_APP_PASS_THRESHOLD="3"
VITE_PASS_THRESHOLD="3"

# 每次抽取的題目數量
REACT_APP_QUESTION_COUNT="5"
VITE_QUESTION_COUNT="5"
```

_(註：本專案同時支援 Create React App 的 `REACT_APP_`與 Vite 的`VITE*` 變數命名，兩者皆已為你配置)*

### 3. 啟動開發伺服器

#### NPM:

```bash
npm start
```

#### Yarn:

```bash
yarn start
```

#### pnpm:

```bash
pnpm start
```

開啟瀏覽器前往 `http://localhost:3000` 即可預覽遊戲。若尚未設定 GAS 網址，系統會自動進入「本地測試模式」。

---

## 📊 Google Sheets 資料庫設定

這套遊戲需要一份 Google 試算表來儲存題目與玩家成績。

### 1. 建立試算表及工作表

在你的 Google Drive 建立一份新的 Google 試算表，並在下方建立兩個工作表，名稱**必須完全符合**：

1. **`題目`** 工作表
2. **`回答`** 工作表

### 2. 設定欄位標頭

請在**第一列 (Row 1)** 輸入以下標頭：

**`題目` 工作表的第一列：**

| 題號       | 題目       | A       | B       | C       | D       | 解答                      |
| :--------- | :--------- | :------ | :------ | :------ | :------ | :------------------------ |
| (填寫內容) | (填寫內容) | (選項A) | (選項B) | (選項C) | (選項D) | (填寫正確選項字母，如: A) |

**`回答` 工作表的第一列：**

| ID  | 闖關次數 | 總分 | 最高分 | 第一次通關分數 | 花了幾次通關 | 最近遊玩時間 |
| :-- | :------- | :--- | :----- | :------------- | :----------- | :----------- |

_(這份工作表只需要建立好第一列標頭即可，後續玩家成績會由程式自動化寫入)_

---

## ⚙️ Google Apps Script (GAS) 部署教學

這是將你的 Google 試算表變成讓遊戲前端可以讀寫的 API 後端之步驟。

### 1. 開啟 Apps Script 編輯器

1. 在剛建立好的 Google 試算表中，點擊上方選單的 **「擴充功能」** -> **「Apps Script」**。
2. 這會開啟一個新的程式碼編輯器視窗。

### 2. 貼上後端程式碼

1. 將編輯器內預設的 `function myFunction() {}` 刪除。
2. 將 `Code.gs` 的完整程式碼 (上文提供處理 doGet/doPost 的那段) 貼上。
3. **儲存 (Ctrl+S 或 Cmd+S)** 專案。

### 3. 部署為網頁應用程式

1. 點擊編輯器右上角的藍色按鈕 **「部署」** -> **「新增部署作業」**。
2. 在左側「選取類型」點擊齒輪圖示 ⚙️，選擇 **「網頁應用程式」**。
3. 填寫設定：
   - **說明**：(隨意填寫，如：Quiz API v1)
   - **執行身分**：選擇 **「我 (你的電子郵件)」**。
   - **誰可以存取**：**非常重要，請選擇「所有人」** (這樣前端才能不須登入 Google 就能讀取題目與寫入成績)。
4. 點擊右下角的 **「部署」**。

### 4. 授權與取得網址

1. 第一次部署時，Google 會要求你「授權存取權」。
2. 點擊「授權存取」，選擇你的 Google 帳號。
3. 若出現「Google 尚未驗證這個應用程式」，請點擊左下角的 **「進階」** -> **「前往『未命名專案』(不安全)」**。
4. 點擊「允許」授權該指令碼讀取你的試算表。
5. 部署完成後，會給予一個 **「網頁應用程式網址」** (開頭為 `https://script.google.com/macros/s/...`)。
6. **複製這串網址**，將其貼到你 React 專案中 `.env` 檔案內的 `REACT_APP_GOOGLE_APP_SCRIPT_URL` 與 `VITE_GOOGLE_APP_SCRIPT_URL`。

---

🎉 **大功告成！現在只要重新啟動 `npm start`，你的遊戲就能讀到遠端 Google Sheet 的題目，並將成績寫回試算表囉！**

---

## 🌐 自動部署至 GitHub Pages

本專案已內建 GitHub Actions 配置（位於 `.github/workflows/deploy.yml`）。只要你將程式碼推送到 GitHub，就可以自動發布到 GitHub Pages。

### 操作流程

1. **將專案推送到 GitHub**
   將本地專案推送到你自己的 GitHub Repository 的 `master` 或 `main` 分支。

2. **前往 Repository 的 Settings (設定)**
   點選 `Settings` -> 左側邊欄選單進入 `Pages`。
   找到 **"Build and deployment"** 區塊：
   - 點開 **"Source"** 下拉選單。
   - 選擇 **"GitHub Actions"**。

3. **設定環境變數 (Secrets and variables)**
   由於 GitHub Pages 預設會讀取我們之前寫在 `.env` 的變數，但因為我們不會把 `.env` 上傳 (安全考量)，所以要在 GitHub 後台手動補充這些變數，請參考專案中的 `.env.example` 以確認需要的變數。
   - 前往 Repository 的 **Settings** -> 選擇左側 **Secrets and variables** -> **Actions**。
   - **設定機密資料 (Secrets)**：
     依序點擊 `New repository secret`，新增變數 `REACT_APP_GOOGLE_APP_SCRIPT_URL`，值請填入你的 GAS 網址。
   - **設定一般變數 (Variables)**：
     點上方的 `Variables` 標籤頁 -> 點擊 `New repository variable`。
     依照需求建立 `REACT_APP_PASS_THRESHOLD` 與 `REACT_APP_QUESTION_COUNT` (如果沒填，預設為 3 與 5)。

4. **觸發自動部署**
   一切設定就緒後，下次只要將變更推送到預設的 `master` 或 `main` 分支，或者收到 Pull Request，GitHub Actions 就會啟動自動化建置程序。
   你可以在 GitHub Repository 頁面的 **"Actions"** 分頁觀察部署狀況。部署完畢後會提供專屬的線上網址，任何人都可以立刻透過該網址遊玩！
