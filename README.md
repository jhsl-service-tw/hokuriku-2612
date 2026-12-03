# 今年の冬は、北陸へ（2026.12 北陸旅行アプリ）

12/9（水）〜12/14（月）北陸旅行專用的網頁 App。可加到 iPhone 主畫面，離線也能看行程。

## 檔案
| 檔案 | 用途 |
|---|---|
| index.html | 主程式（行程資料也寫在裡面） |
| manifest.json | 加到主畫面用的設定 |
| sw.js | 離線快取（改了 index.html 後，把 `VERSION` 改成 v2、v3…手機才會更新） |
| icon.svg / icon-*.png | App 圖示 |

## 分頁
- 今日：出發前顯示倒數、期限、待辦、天氣；旅行中顯示當天行程與下一站
- 行程：6 天時間軸，● 為未預約／未確認
- 予約：機票、飯店、交通、餐廳（交通與餐廳可切換「予約済／未予約」，存在各自手機）
- リスト：出發前待辦、持ち物、御朱印、お土産（存在各自手機）
- 家計簿：兩人同步記帳＋精算、日圓↔台幣換算

## 家計簿同步（Firebase）設定
沒設定也能用，但只會存在自己的手機。要兩人同步請照以下設定：

1. 到 https://console.firebase.google.com 建立專案（名稱隨意，Analytics 可關閉）
2. 左側「Build → Authentication」→ 開始使用 →「Sign-in method」啟用 **匿名（Anonymous）**
3. 左側「Build → Firestore Database」→ 建立資料庫（地區選 `asia-northeast1` 東京，正式版模式）
4. Firestore 的「規則」分頁貼上以下內容並發布：
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /trips/hokuriku-2612/{document=**} {
         allow read, write: if request.auth != null;
       }
     }
   }
   ```
5. 專案設定（齒輪）→「一般」→ 下方「你的應用程式」新增 **網頁應用程式（</>）** → 複製 `firebaseConfig`
6. 把 index.html 裡的 `const FIREBASE_CONFIG = null;` 改成：
   ```js
   const FIREBASE_CONFIG = {
     apiKey: "...",
     authDomain: "...",
     projectId: "...",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
7. 把 sw.js 的 `VERSION` 加 1 後上傳

家計簿右上角顯示「同期中」就代表成功。

※ 知道網址的人理論上可以寫入家計簿，網址不要公開分享。

## 加到 iPhone 主畫面
Safari 開啟網址 → 分享按鈕 →「加入主畫面」
