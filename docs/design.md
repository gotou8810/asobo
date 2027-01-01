# 設計 — ASOBO！ v1

> 状態：v1 設計確定。
> 要件は `requirements.md` を参照。機能番号（F1〜F7）は要件定義と対応している。
> 【要確認】は、実装時に Expo SDK 58 のドキュメントで API を確認してから使うもの。

## 1. 全体構成

```
 iPhone アプリ（Expo）
   │  読み取り：Firestore を直接購読（セキュリティルールで制限）
   │  書き込み：Cloud Functions（callable）経由
   ▼
 Firebase
   ├─ Auth ............ 匿名認証
   ├─ Firestore ....... ユーザー・フレンド・お誘い・通報
   ├─ Storage ......... アイコン画像
   ├─ Cloud Functions . 書き込みの検証、プッシュ通知の送信、アカウント削除
   └─ Hosting ......... 招待リンク用のページと apple-app-site-association
        │
        ▼
 Expo Push Service → APNs → 相手の iPhone
```

**方針**
- 書き込みは、ほぼすべて Cloud Functions を通す。ブロック中か、フレンドか、期限内か、をサーバー側で必ず確かめるため。アプリ側だけのチェックだと、改ざんされたアプリから回避できてしまう。
- 読み取りは、Firestore をアプリから直接購読する。画面がリアルタイムに更新される。見てよいデータだけ読めるよう、セキュリティルールで制限する。
- プッシュ通知は Cloud Functions から Expo Push Service に送る。APNs とのやり取りは Expo に任せる。

## 2. 技術スタック

| 用途 | 採用 | 備考 |
| --- | --- | --- |
| アプリ基盤 | Expo SDK 58 / React Native 0.88 / TypeScript | |
| 画面遷移 | Expo Router（`src/app/`） | |
| Firebase 接続 | Firebase JS SDK（`firebase` 12 以上） | Expo の推奨。ネイティブ設定が不要 |
| ログイン状態の保持 | `@react-native-async-storage/async-storage` | 匿名アカウントをアプリ再起動後も保つため【要確認】 |
| プッシュ通知 | `expo-notifications` | 開発ビルドと Apple Developer Program（有料）が必要 |
| QR 読み取り | `expo-camera`（`CameraView` の `onBarcodeScanned`） | カメラ許可の説明文を app.json に設定 |
| QR 表示 | `react-native-qrcode-svg` + `react-native-svg` | Expo 公式に QR 生成がないため、ここだけ外部ライブラリ |
| アイコン画像 | `expo-image-picker` で選択 → `expo-image-manipulator` で縮小 → Storage に保存 | 表示は `expo-image`（導入済み） |
| 日付・時刻の選択 | `@expo/ui` の DatePicker（導入済み） | iOS 標準のカレンダー表示【要確認】 |
| 内容のプルダウン | `@expo/ui` の Picker（メニュー形式） | 【要確認】 |
| 招待リンクの共有 | React Native 標準の `Share` | iOS の共有シートから LINE などへ送れる |
| 状態管理 | React の state と Firestore の購読（カスタムフック） | v1 の規模なら専用ライブラリは不要 |
| サーバー | Cloud Functions（TypeScript、`functions/` フォルダ） | |
| プッシュ送信（サーバー） | `expo-server-sdk` | |

## 3. 画面構成

### 3.1 画面一覧

| # | 画面 | ルート（`src/app/` 配下） | 内容 | 機能 |
| --- | --- | --- | --- | --- |
| S1 | プロフィール登録 | `onboarding.tsx` | 初回のみ。ニックネーム（必須）とアイコン（任意）を入れる | F1-2 |
| S2 | お誘い一覧（ホーム） | `(tabs)/index.tsx` | 「届いた」「送った」の切り替え。右下に「誘う」ボタン | F6 |
| S3 | フレンド一覧 | `(tabs)/friends.tsx` | フレンド一覧。上部に「追加」と「申請 (n件)」 | F2-4 |
| S4 | 設定 | `(tabs)/settings.tsx` | プロフィール編集、ブロック一覧、プライバシーポリシー、アカウント削除 | F1-3, F1-5 |
| S5 | お誘い作成 | `invitations/new.tsx`（モーダル） | 相手 → 日付 → 時間 → 内容 → メモ → 確認 → 送信 | F3 |
| S6 | お誘い詳細 | `invitations/[id].tsx` | 内容表示。届いた側は OK / NG ＋メモ。送った側は取り消し。通報 | F4, F3-9, F7-2 |
| S7 | フレンド追加 | `friends/add.tsx` | 自分の QR とユーザーID の表示、ID 検索、招待リンクの共有、QR 読み取りへ | F2-1 |
| S8 | QR 読み取り | `friends/scan.tsx`（モーダル） | カメラで相手の QR を読む → S10 へ | F2-1 |
| S9 | 届いたフレンド申請 | `friends/requests.tsx` | 承認 / 拒否 | F2-3 |
| S10 | ユーザー表示・申請 | `u/[userId].tsx` | 招待リンク・QR・ID 検索の行き先。ニックネームとアイコンを出し「フレンド申請」 | F2-1 |
| S11 | フレンド詳細 | `friends/[uid].tsx` | このフレンドを誘う、削除、ブロック、通報 | F2-5, F7 |
| S12 | 通報 | `report.tsx`（モーダル） | 理由を選ぶ＋コメント＋「ブロックもする」 | F7-2, F7-3 |
| S13 | プロフィール編集 | `settings/profile.tsx` | ニックネーム・アイコンの変更 | F1-3 |
| S14 | ブロック一覧 | `settings/blocks.tsx` | ブロック解除 | F7-1 |

- タブは「お誘い」「フレンド」「設定」の3つ。今あるテンプレートの `explore` タブは削除する。
- プロフィール未登録の間は、どの画面を開いても S1 に送る。

### 3.2 主な流れ

**お誘いを送る**：S2「誘う」（または S11「このフレンドを誘う」）→ S5 → 送信 → S2 に戻る
**回答する**：通知をタップ → S6 → OK / NG（＋メモ）
**フレンドになる（QR）**：相手が S7 で自分の QR を表示 → 自分が S8 で読み取る → S10 で申請 → 相手の S9 で承認
**フレンドになる（招待リンク）**：S7 で共有 → 受け取った人がリンクをタップ → アプリが開いて S10 → 申請

### 3.3 招待リンクと QR の中身

QR コードと招待リンクは、同じ URL にそろえる。

```
https://<ドメイン>/u/<ユーザーID>
```

- アプリがある人：Universal Links でアプリの S10 が開く。iPhone 標準のカメラで QR を読んでも同じように開く。
- アプリがない人：Firebase Hosting の案内ページが開き、App Store へのボタンを出す。インストール後に、もう一度リンクを開いてもらう。
- ドメインは Firebase Hosting の無料ドメイン（`<プロジェクト名>.web.app`）を使う。
- `apple-app-site-association` を Hosting の `/.well-known/` に置く。app.json の `ios.associatedDomains` に `applinks:<ドメイン>` を設定する。

## 4. データ設計（Firestore）

### 4.1 コレクション一覧

```
users/{uid}                     公開プロフィール
users/{uid}/private/settings    本人だけが読む設定（プッシュトークン）
users/{uid}/friends/{friendUid} フレンド
users/{uid}/blocks/{blockedUid} ブロックした相手
userIds/{userId}                ユーザーID → uid の対応表（重複防止）
friendRequests/{fromUid_toUid}  フレンド申請
invitations/{invitationId}      お誘い
reports/{reportId}              通報（運営だけが読む）
```

`uid` は Firebase Auth が発行する内部 ID で、画面には出さない。`userId` は画面に出す8桁の ID。

### 4.2 各ドキュメントの項目

**users/{uid}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| userId | string | 自動発行の8桁 ID。英小文字と数字。読み間違えやすい `0 o 1 l i` は使わない |
| nickname | string | 1〜20文字 【仮】 |
| iconPath | string \| null | Storage 上のパス。null ならデフォルト画像 |
| createdAt | timestamp | |

**users/{uid}/private/settings**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| expoPushToken | string \| null | 通知の送り先 |

**users/{uid}/friends/{friendUid}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| since | timestamp | フレンドになった日時 |

両方のユーザーに1件ずつ作る（A の friends に B、B の friends に A）。

**users/{uid}/blocks/{blockedUid}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| createdAt | timestamp | |

**friendRequests/{fromUid_toUid}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| fromUid / toUid | string | |
| status | `pending` / `accepted` / `rejected` | |
| createdAt / updatedAt | timestamp | |

ドキュメント ID を「送信者_受信者」にして、同じ相手への申請が重複しないようにする。

**invitations/{invitationId}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| fromUid / toUid | string | 誘う側 / 誘われる側 |
| participants | string[] | `[fromUid, toUid]`。一覧の検索用 |
| date | string | 予定日 `YYYY-MM-DD` |
| timeMode | `exact` / `rough` | 時刻指定 / ざっくり指定 |
| startAt / endAt | timestamp \| null | 時刻指定のときだけ |
| roughSlot | `morning` / `noon` / `evening` / `night` / `allday` \| null | ざっくり指定のときだけ |
| category | `meal` / `cafe` / `drink` / `play` / `other` | ご飯 / カフェ / 飲み / 遊び / その他 |
| categoryText | string \| null | 「その他」の自由入力（20文字まで） |
| memo | string | 0〜200文字 |
| status | `pending` / `ok` / `ng` / `cancelled` | 回答待ち / OK / NG / 取り消し |
| responseMemo | string | 回答のメモ。0〜200文字 |
| expiresAt | timestamp | 回答期限（4.3 参照） |
| eventStartAt | timestamp | 予定の開始（4.3 参照）。回答変更の締め切りに使う |
| createdAt / respondedAt / updatedAt | timestamp | |

- 「期限切れ」は保存しない。`status が pending かつ 今 > expiresAt` のとき、画面で「期限切れ」と表示する。サーバー側も、期限を過ぎた回答は受け付けない。
- v2 のグループ対応では、`toUid` を複数人に広げる想定。`participants` を最初から配列にしているのはそのため。

**reports/{reportId}**

| 項目 | 型 | 内容 |
| --- | --- | --- |
| reporterUid / targetUid | string | 通報した人 / された人 |
| invitationId | string \| null | お誘い詳細から通報したとき |
| reason | `spam` / `inappropriate` / `other` | 迷惑行為 / 不適切な内容 / その他 |
| comment | string | 任意 |
| createdAt | timestamp | |

### 4.3 日時の扱い

- 日時はすべて日本時間（Asia/Tokyo）として扱う。
- ざっくり指定の開始時刻は、次の時刻とみなす 【仮】：朝 8:00 / 昼 12:00 / 夕方 16:00 / 夜 19:00 / 終日 0:00
- `eventStartAt` は、時刻指定なら `startAt`、ざっくり指定なら上の時刻。
- `expiresAt` は「送信から24時間後」と `eventStartAt` の早いほう。
- 回答の変更は `eventStartAt` まで。取り消しも `eventStartAt` まで 【仮】。

### 4.4 Storage

```
icons/{uid}.jpg   512×512 に縮小した JPEG
```

## 5. Cloud Functions

### 5.1 アプリから呼ぶ関数（callable）

| 関数 | 処理 | 主なチェック | 通知 |
| --- | --- | --- | --- |
| `createProfile` | ユーザーID を発行し、users と userIds を作る | 未登録であること | |
| `updateProfile` | ニックネーム・アイコンの更新 | 文字数 | |
| `lookupUser` | ユーザーID → ニックネームとアイコンだけ返す | ブロック関係なら「見つかりません」 | |
| `sendFriendRequest` | 申請を作る | 自分でない、既にフレンドでない、ブロック関係でない | 相手へ（F5-4） |
| `respondFriendRequest` | 承認 / 拒否。承認なら両方に friends を作る | 自分宛ての申請 | |
| `removeFriend` | 両方の friends を消す | | |
| `blockUser` / `unblockUser` | blocks の追加 / 削除。ブロック時はフレンドも外す | | なし（相手に知らせない） |
| `createInvitation` | お誘いを作る | フレンドである、ブロック関係でない、日時が未来、文字数 | 相手へ（F5-1） |
| `respondInvitation` | OK / NG と回答メモを保存（変更も同じ関数） | 自分宛て、取り消されていない、未回答なら期限内、回答済みなら `eventStartAt` 前 | 誘う側へ（F5-2） |
| `cancelInvitation` | status を `cancelled` に | 自分が送ったもの、`eventStartAt` 前 | 相手へ（F5-3） |
| `reportUser` | reports を作る。指定があればブロックも | | なし |
| `deleteAccount` | 本人のデータ・アイコン・Auth アカウントを削除 | | なし |

- 相手からブロックされている場合も、送る側にはブロックされたと分からないようにする。たとえば申請は「送信済み」と表示するが、実際には相手に届けない 【仮】。
- アカウント削除では、送ったお誘いと届いたお誘いも削除する 【仮】。

### 5.2 通知の中身

| 通知 | 本文の例 | タップ先 |
| --- | --- | --- |
| お誘いが届いた | 「〇〇さんからお誘い：12/20(土) 夜 ご飯」 | S6 |
| 回答が来た | 「〇〇さんが OK しました」/「NG しました」 | S6 |
| 取り消された | 「〇〇さんがお誘いを取り消しました」 | S6 |
| フレンド申請 | 「〇〇さんからフレンド申請が届きました」 | S9 |

通知のデータに遷移先のパス（例：`/invitations/abc123`）を入れておき、タップされたらその画面を開く。

## 6. セキュリティルール（方針）

- **users/{uid}**：本人、またはそのフレンドだけが読める。本人以外の ID 検索は `lookupUser` 経由にして、最小限の情報しか返さない。
- **users/{uid}/private・friends・blocks**：本人だけが読める。
- **userIds**：アプリからは読み書き不可（Functions のみ）。
- **friendRequests**：送信者と受信者だけが読める。
- **invitations**：`participants` に含まれる人だけが読める。
- **reports**：アプリからは読み書き不可。運営は Firebase コンソールで見る。
- **書き込み**：アプリからの直接書き込みは、すべて不可。Functions 経由のみ。
- **Storage `icons/{uid}.jpg`**：書き込みは本人のみ。画像形式で 1MB 以下。読み取りはログイン済みユーザー。

## 7. ディレクトリ構成

```
asobo/
  src/
    app/                 画面（3章のルート）
    components/          UI 部品
    constants/           テーマ、選択肢（内容カテゴリ・ざっくり時間帯）
    hooks/               Firestore 購読などのフック（useInvitations, useFriends …）
    lib/
      firebase.ts        Firebase の初期化
      api.ts             Cloud Functions の呼び出しをまとめる
      notifications.ts   通知の許可・トークン登録・タップ時の遷移
      datetime.ts        日時の計算と表示（4.3 のルール）
    types/               Invitation, User などの型
  functions/             Cloud Functions（TypeScript）
  hosting/               招待リンクの案内ページと .well-known/apple-app-site-association
  firestore.rules
  storage.rules
  .env.local             Firebase の設定値（Git に入れない）
  .env.example           .env.local の見本（値は空）
```

- Firebase の設定値は `EXPO_PUBLIC_FIREBASE_*` という名前で `.env.local` に置く。
  - この値はアプリに組み込まれるため、完全な秘密にはならない。守りはセキュリティルールと Functions のチェックで行う。
- Functions 側の秘密情報（将来のメール送信用キーなど）は、Firebase の Secret Manager に置く。

## 8. デザイン

### 8.1 全体

- 白を基調にしたシンプルなデザイン。余白を広めにとり、色は文字色とアクセント1色に絞る。
- v1 はライトモードのみ（app.json の `userInterfaceStyle` を `light` にする）【仮】
- 色 【仮】

| 用途 | 色 |
| --- | --- |
| 背景 | `#FFFFFF` |
| カード・区切りの背景 | `#F5F5F7` |
| 文字 | `#1C1C1E` |
| 補足の文字 | `#8E8E93` |
| アクセント（ボタン・OK） | `#FF8A3D`（あたたかいオレンジ） |
| NG・削除 | `#8E8E93`（赤は使わず、やわらかく見せる） |

### 8.2 握手モチーフ

お誘いを「手を差し出す」、OK を「握り返す」で表す。アプリのシンボルとして、一覧・詳細・通知で一貫して使う。

| お誘いの状態 | 表示 |
| --- | --- |
| 回答待ち | 片手だけ（差し出した手）。ゆっくり小さく揺れる |
| OK | 両手で握手 |
| NG | 差し出した手がそっと下がり、グレーになる |
| 期限切れ・取り消し | 片手のままグレー |

**アニメーション**
- 誘われた側が OK を押したとき：反対側から手が伸びてきて握り返す（1秒弱）。
- 誘った側が、OK になったお誘いを初めて開いたとき：同じアニメーションを1回だけ再生する。
- 動きは `react-native-reanimated`（導入済み）で作る。

**使う場所**
- S2 お誘い一覧：各行の左に、状態に応じた小さな手のアイコン
- S6 お誘い詳細：画面上部に大きく表示。OK を押すとアニメーション
- プッシュ通知：通知の見た目はアプリアイコン固定で変えられないため、本文の先頭に絵文字を付ける
  - お誘い：「🫱 〇〇さんからお誘い：12/20(土) 夜 ご飯」
  - OK：「🤝 〇〇さんが OK しました」
- アプリアイコン・スプラッシュ画面にも、差し出した手を使う 【仮】

**手の絵**
- オリジナルの SVG イラストを用意する。「差し出した手」と「握り返す手」を別パーツにして、アニメーションで組み合わせる。
- 表示は `react-native-svg` を使う（QR 表示と共通）。

## 9. 開発・配布の環境

- **開発用 PC**：Windows のため、iOS シミュレーターと Xcode は使えない。手元の iPhone（あり）で確認する。
- **進め方**：Apple Developer Program に未加入のため、次の2段階で進める。
  1. **加入前**：iPhone の Expo Go アプリで動かす。Firebase JS SDK は Expo Go で動くので、通知以外の画面と機能はここで作れる。招待リンクの代わりに、Expo Go 用のリンク（`exp://…/--/u/<ユーザーID>`）で S10 の動きを確認する。
  2. **加入後**：EAS Build で開発ビルドを作り、iPhone に入れる。プッシュ通知と Universal Links をここで実装・確認する。
- **Apple Developer Program**：有料会員（年会費制）が必要。プッシュ通知の鍵、Universal Links、iPhone 向けの開発ビルド、App Store 公開に使う。通知の実装に入る前までに加入する。
- **Firebase の料金プラン**：Blaze プラン（従量課金）にする。予算アラートを設定する。
- **Firebase プロジェクト**：開発用と本番用の2つに分ける 【仮】。

## 10. 決定事項の記録

| # | 質問 | 回答 |
| --- | --- | --- |
| D1 | Apple Developer Program | 未加入 → 通知の実装前までに加入。それまでは Expo Go で開発 |
| D2 | Firebase Blaze プラン | 可 |
| D3 | 招待リンクのドメイン | Firebase の無料ドメイン（`○○.web.app`） |
| D4 | デザイン | 白基調のシンプルなデザイン。お誘いは片手、OK で握り返す握手モチーフ |
| D5 | 手の絵 | オリジナルの SVG イラスト |
| D6 | NG の表現 | 差し出した手がそっと下がる |
| D7 | 確認用 iPhone | あり |
| D8 | Firebase のロケーション | `asia-northeast1`（東京）。Firestore・Storage・Cloud Functions をそろえる。Storage は東京だと無料枠の対象外だが、アイコン画像だけなので費用はわずか |
