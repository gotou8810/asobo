# asobo

Expo (SDK 58) / React Native 0.88 / Expo Router のモバイルアプリ。

@AGENTS.md

## ドキュメント

作業前に関連するドキュメントを読むこと。

- `docs/requirements.md` — 何を作るか（目的・ユーザー・機能要件）
- `docs/design.md` — どう作るか（画面構成・データ設計・技術選定）
- `docs/tasks.md` — 実装タスクと進捗

## 作業ルール

- 仕様は `docs/requirements.md` と `docs/design.md` に従う。食い違いや不明点があれば実装前に確認する。
- タスクを終えたら `docs/tasks.md` のチェックを更新する。
- 完了前に `npx expo lint` と `npx tsc --noEmit` を通す。

# ASOBO！ 開発ルール
- 技術：Expo (React Native) + TypeScript + Expo Router、バックエンドは Firebase（Auth / Firestore / Cloud Functions）
- 開発者はコードを詳しく読まない前提。変更点は日本語で短く説明すること
- 作業は docs/tasks.md のタスクを1つずつ進め、終わったらチェックを付ける
- 仕様が曖昧なときは実装せず、質問すること
- 1タスクが終わるごとに、コミットメッセージ案を提示すること
- 秘密情報（APIキー等）はコードに直書きせず .env に置く