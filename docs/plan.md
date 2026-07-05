# AIプロンプト生成ツール(make-pronpt) 実装計画

## Context

生成AI(Claude, GPT, Gemini等)に投げる「良いプロンプト」を作るのは、やりたいことを最初から具体的に言語化できないと難しい。このツールは、ユーザーが入力した「生成したい内容」が抽象的・曖昧な場合にAIが動的に深掘りの質問を投げかけ、対話を通じて情報を補完し、他の生成AIにそのまま貼り付けて使える完成度の高いプロンプトを作成することを目的とする。

開発者自身が日常的に使う専用ツールとして、外出先やスマホからもアクセスできるようVercelにデプロイする。ホスティング・DB・LLMのいずれもできるだけ無料枠に収める方針で、まずは最小構成で動かし、後から機能を追加していく。

## 確定した要件

- **提供形態**: Webアプリ(Next.js)、自分専用、認証なし(Basic認証などのアクセス保護はMVPでは入れない)
- **用途**: カテゴリを絞らない汎用プロンプト生成ツール
- **深掘り対話**: チャット形式。AIが対話履歴を見て都度動的に質問を生成(1ターン1質問)。終了判定はAIにさせず、ユーザーが任意のタイミングで押せる「これで生成する」ボタンをトリガーに最終プロンプトを生成する
- **LLMプロバイダ**: Google Gemini(無料枠あり、デフォルト)/ Anthropic Claude / OpenAI GPT の3つをMVPから対応。APIキーは`.env`に直接記載(UIでの入力機能は作らない)
- **データ永続化**: セッション・対話履歴・生成結果をDBに保存し、後から一覧・見返しができるようにする
- **コスト方針**: ホスティング(Vercel Hobby)・DB(Neon無料枠)は無料枠内。LLMは深掘り対話のデフォルトをGemini Flash(無料枠)にしてコストを抑え、Claude/OpenAIは選択制で使えるようにする
- **アカウント準備**: Vercel/Neon/各LLM APIキーは一部未準備 → セットアップ手順を明記する

## アーキテクチャ

**Next.js 15 (App Router) + TypeScript + Tailwind CSS + shadcn/ui**、Vercelへサーバーレスデプロイ。

| 処理 | 実装方式 | 理由 |
|---|---|---|
| 深掘りチャット(ストリーミング) | Route Handler `app/api/chat/route.ts` | Vercel AI SDKの`useChat`と最も素直に噛み合う |
| 最終プロンプト生成 | Server Action `app/actions/generate.ts` | 1回限りの呼び出しで、専用エンドポイント不要 |
| セッション作成/一覧/削除 | Server Action `app/actions/sessions.ts` | 単純なCRUD |

データフロー:
1. トップページで「生成したい内容」+ プロバイダ/モデル選択 → セッション作成 → `/session/[id]`へ遷移
2. Server ComponentがDBから既存メッセージを取得し`ChatPanel`(Client Component)に渡す
3. `ChatPanel`は`useChat`でメッセージ送受信。`/api/chat`が受信内容をDB保存 → 深掘り用システムプロンプトでストリーミング応答 → `onFinish`でAI発言もDB保存
4. 常時表示の「これで生成する」ボタン押下で`generateFinalPrompt(sessionId)` Server Actionを実行。DB上の全会話を1つのプロンプトに整形し、最終生成用システムプロンプトで1回生成 → `generated_prompts`に保存し画面表示(コピー可能)
5. Vercelはステートレスなため、React stateに依存せずメッセージ単位で即時DB永続化する

## マルチLLMプロバイダ抽象化

**Vercel AI SDK**(`ai` + `@ai-sdk/google` + `@ai-sdk/anthropic` + `@ai-sdk/openai`)を採用し、自作の抽象化レイヤーは最小限にする。

```
lib/llm/
  providers.ts   # getModel(provider, modelId) -> LanguageModel を返す唯一の分岐点
  config.ts      # UI用プロバイダ/モデル一覧。envにキーがあるものだけ有効化。デフォルトは Gemini Flash
  prompts/
    clarify.ts   # 深掘り質問用システムプロンプト
    finalize.ts  # 最終プロンプト生成用システムプロンプト
  chat.ts        # streamText() ラッパー(clarify用)
  generate.ts    # generateText() ラッパー(finalize用)
```

新プロバイダを追加する際は対応SDKをインストールし`getModel()`に1ケース追加するだけでよい。

## データベース

**Vercel Postgres(Neon) + Drizzle ORM**(無料枠内で運用)。

- Vercel/Neonとの統合が容易で環境変数`DATABASE_URL`が自動注入される
- Drizzleはコード生成ステップが不要で、Neonのサーバーレスドライバ(`@neondatabase/serverless`)と組み合わせやすい

### データモデル(`lib/db/schema.ts`)

```ts
export const sessions = pgTable('sessions', {
  id: uuid('id').primaryKey().defaultRandom(),
  title: text('title'),
  initialInput: text('initial_input').notNull(),
  provider: text('provider').notNull(),   // 'google' | 'anthropic' | 'openai'
  model: text('model').notNull(),
  status: text('status').notNull().default('in_progress'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  role: text('role').notNull(),   // 'user' | 'assistant'
  content: text('content').notNull(),
  sequence: serial('sequence'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const generatedPrompts = pgTable('generated_prompts', {
  id: uuid('id').primaryKey().defaultRandom(),
  sessionId: uuid('session_id').notNull().references(() => sessions.id, { onDelete: 'cascade' }),
  content: text('content').notNull(),
  provider: text('provider').notNull(),
  model: text('model').notNull(),
  metadata: jsonb('metadata'),   // 将来のトークン使用量等の予約フィールド
  createdAt: timestamp('created_at').defaultNow().notNull(),
});
```

- `sessions` 1—N `messages`、`sessions` 1—N `generated_prompts`(再生成を複数回許容し、最新を優先表示)
- ユーザーテーブルは作らない(認証なしのため)
- systemロールのメッセージはDBに保存しない(システムプロンプトはコードで管理)

## プロンプト設計方針

深掘り用と最終生成用のシステムプロンプトを完全に分離する(役割・出力形式が異なるため混在させない)。

- **`clarify.ts`**: 「聞き取りを行うインタビュアー」として振る舞わせる。1ターン1質問、既出内容は繰り返さない(会話履歴をコンテキストとして渡す)。終了判定はさせず、ユーザーがボタンを押すまで何度でも聞き続けてよい前提を明記
- **`finalize.ts`**: 「プロンプトエンジニアリングの専門家」として、会話全体から**単体で完結した**プロンプトを1つだけ出力させる。「上記の会話を踏まえて」等の参照表現やメタ的な前置き・後置きを禁止。実装上は会話をマルチターンのまま渡さず、「初期入力+Q&A」を1つのテキストブロックに整形して1回のuserメッセージとして渡す(clarifyの人格が混線しないようにするため)

## UI構成

```
app/
  page.tsx                 # トップ: 入力 + プロバイダ/モデル選択 + 開始
  session/[id]/page.tsx    # チャット + 生成結果画面
  history/page.tsx         # 過去セッション一覧
  api/chat/route.ts
  actions/{sessions.ts, generate.ts}

components/
  chat/
    chat-panel.tsx
    message-bubble.tsx
    chat-input-bar.tsx
    generate-button.tsx        # 対話中いつでも押せる常時表示ボタン
    generated-prompt-panel.tsx # 生成結果表示・コピー・再生成
  history/
    session-list.tsx
    session-list-item.tsx
  ui/                          # shadcn/ui (button, textarea, card, badge, dropdown-menu, scroll-area)
```

## MVPスコープ

**含める**
- 新規セッション作成 → 深掘りチャット → 「これで生成」→ 結果表示・コピー・再生成
- プロバイダ/モデル選択(env上でキーが設定されているものだけドロップダウンに表示。デフォルトはGemini Flash)
- セッション/メッセージ/生成結果のDB永続化
- 履歴一覧 + 個別セッションの再訪問(閲覧・チャット継続・再生成)
- Vercelへのデプロイ(無料枠)

**含めない(将来拡張)**
- アクセス保護(Basic認証等) — 今回は不要と判断。必要になれば`middleware.ts`で追加可能
- 深掘り質問の選択肢チップ化(構造化出力)
- セッションタイトルの自動生成
- 生成後プロンプトへの追加チャット微調整
- カテゴリ/テンプレート機能
- トークン使用量・コストの記録(`generated_prompts.metadata`に予約済み)
- 履歴の検索・エクスポート

## セットアップ手順

1. `npx create-next-app@latest . --typescript --tailwind --app --eslint --import-alias "@/*"`
2. 依存追加
   ```
   npm install ai @ai-sdk/google @ai-sdk/anthropic @ai-sdk/openai @ai-sdk/react
   npm install drizzle-orm @neondatabase/serverless zod
   npm install -D drizzle-kit
   npx shadcn@latest init
   npx shadcn@latest add button textarea card badge dropdown-menu scroll-area
   ```
   (AI SDKはバージョンによりAPIが変わることがあるため実装時に最新ドキュメントを確認)
3. 未準備のアカウントを作成:
   - Vercelアカウント(無料)
   - Vercelダッシュボード → Storage → Postgres(Neon)を作成・連携し`DATABASE_URL`取得
   - Google AI Studioで無料のGemini APIキーを取得
   - 必要ならAnthropic/OpenAIのAPIキーも取得(任意、後から追加可)
4. `.env.local`(`.gitignore`済み)
   ```
   GOOGLE_GENERATIVE_AI_API_KEY=...
   ANTHROPIC_API_KEY=...
   OPENAI_API_KEY=...
   DATABASE_URL=postgres://...
   ```
5. `drizzle.config.ts` + `lib/db/schema.ts`実装 → `npx drizzle-kit generate` → `npx drizzle-kit migrate`
6. `lib/db/client.ts`(Drizzle+Neonシングルトン)、`lib/llm/*`(プロバイダ抽象化・プロンプト・chat/generateラッパー)を実装
7. `app/api/chat/route.ts`、`app/actions/{sessions,generate}.ts`を実装
8. 画面・コンポーネントを実装
9. ローカルで`npm run dev`し、DB永続化・ストリーミング・生成フローをE2E確認
10. GitHubにpush → Vercelにインポート → 環境変数を設定してデプロイ

## 検証方法

- ローカルで`npm run dev`を起動し、以下を手動確認する:
  - トップページから抽象的な入力(例:「アプリのアイデアを考えて」)でセッションを作成し、AIが深掘り質問をストリーミングで返すこと
  - 数ターン対話した後、「これで生成する」ボタンをどのタイミングで押しても最終プロンプトが生成されること
  - 生成結果がコピーできること、再生成すると`generated_prompts`に新しいレコードが増えること
  - 履歴一覧から過去セッションを開き、対話を継続できること
  - プロバイダ/モデルの切り替え(Gemini/Claude/OpenAI)が動作すること(envにキーがあるものだけ選択肢に出ること)
- Vercelへのデプロイ後、スマホ/外出先からアクセスできることを確認する
