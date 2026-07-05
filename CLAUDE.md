# CLAUDE.md

# 共通のプロジェクト定義や規約は以下を参照してください
@AGENTS.md

## 開発コマンド
- ビルド: `npm run build`
- テスト実行: `npm run test`
- 型チェック: `npm run type-check`

## 運用ルール
- コードを修正した後は、必ず上記のテスト実行コマンドでエラーがないか確認してください。
- 複雑なロジックを実装する際は、実装前に一度 `/plan` モードを使って設計を提示してください。
- コメントは日本語で書く


## Boundaries
- `.env*` ファイルを変更・コミットしない

## Workflow
- 3ステップ以上のタスクはPlanモードで開始する
- リサーチ・調査はサブエージェントに任せる

## Git
- コミットメッセージ: Conventional Commits 準拠
  - `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`
- ブランチ名: `feature/xxx`, `fix/xxx`
