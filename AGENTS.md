# AGENTS.md

## Code Style
- ファイル名: kebab-case (`user-profile.tsx`)
- ディレクトリ構成は `src/app` 以下のApp Routerの規約に厳格に従うこと。
- 型定義で `any` の使用は厳禁。
- TypeScript strict modeを使う
- コンポーネント: PascalCase の関数コンポーネント
- 状態管理: useState + useReducer を優先、グローバル状態は Zustand
- API呼び出し: `src/lib/api/` 配下に集約

## Workflow
- 変更前にテストを実行し、既存テストが通ることを確認する
