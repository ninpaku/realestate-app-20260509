# realestate-app-20260509

不動産管理Webアプリ。物件・テナント・契約・請求を一元管理するシングルページアプリケーション。

## 技術スタック

| レイヤー | 技術 |
|---------|------|
| フロントエンド | React 18 + Vite |
| バックエンド / DB | Supabase (PostgreSQL + Auth + Storage) |
| スタイリング | CSS (カスタム) |
| ルーティング | React Router DOM |
| 言語 | JavaScript / JSX |

## 開発コマンド

```bash
npm install        # 依存パッケージのインストール
npm run dev        # 開発サーバー起動 → http://localhost:5173
npm run build      # 本番ビルド (dist/)
npm run preview    # ビルド成果物のプレビュー
```

## ディレクトリ構成

```
src/
├── lib/
│   └── supabase.js          # Supabaseクライアント (シングルトン)
├── contexts/
│   └── AuthContext.jsx      # 認証状態管理 / useAuth フック
├── components/
│   └── PrivateRoute.jsx     # 未ログイン時リダイレクト
├── hooks/
│   ├── useProperties.js     # 物件CRUD
│   ├── useTenants.js        # テナントCRUD
│   └── useContracts.js      # 契約・請求CRUD
├── pages/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── Properties.jsx       # 物件一覧・管理
│   ├── Tenants.jsx          # テナント一覧・管理
│   └── Contracts.jsx        # 契約・請求管理
├── App.jsx                  # ルーティング定義
├── main.jsx                 # エントリーポイント
└── index.css                # グローバルスタイル
supabase/
└── schema.sql               # テーブル定義 + RLS ポリシー
```

## 環境変数

`.env` ファイルを作成し、以下を設定する（`.gitignore` で除外済み）:

```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key
```

`.env.example` をテンプレートとして使用すること。

## データベース設計 (Supabase)

### テーブル一覧

| テーブル | 説明 |
|---------|------|
| `properties` | 物件情報 (名称・家賃・エリア・間取り) |
| `tenants` | テナント情報 (氏名・連絡先) |
| `contracts` | 契約情報 (物件・テナント・期間・家賃) |

### Row Level Security (RLS)

全テーブルで RLS を有効化。ユーザーは自分が登録したデータのみ操作可能。
`user_id = auth.uid()` の条件を SELECT / INSERT / UPDATE / DELETE 全ポリシーに適用すること。

## 主要機能

### 認証
- Supabase Auth によるメール + パスワード認証
- `AuthContext` で認証状態をグローバル管理
- `useAuth()` フックで各コンポーネントから参照
- `PrivateRoute` で未認証ユーザーを `/login` にリダイレクト

### 物件管理
- 物件の一覧表示・新規登録・編集・削除 (CRUD)
- 対象フィールド: 物件名・家賃・エリア・間取り

### テナント管理
- テナントの一覧表示・新規登録・編集・削除

### 契約・請求管理
- 契約 (物件 + テナント + 期間) の管理
- 家賃請求ステータスの管理

## コーディング規約

- コンポーネントは **named export** で統一 (`export function Foo` / `export const Foo`)
- カスタムフックは `src/hooks/` に配置し、テーブル単位で分割
- コメントは WHY が自明でない場合のみ記述（WHAT の説明は不要）
- エラーメッセージ・UI テキストは **日本語** で統一
- 環境変数はすべて `VITE_` プレフィックスを付ける

## Git 運用ルール

### 基本方針：コード変更のたびに必ずGitHubへプッシュする

コードを変更したら、以下の手順を必ず実行すること。作業途中でも小さい単位でコミット＆プッシュを行い、変更履歴を常に GitHub に反映させる。

```bash
git add <変更ファイル>
git commit -m "feat: 変更内容の説明"
git push origin <ブランチ名>
```

### ブランチ戦略

```
main        # 本番環境（直接コミット禁止）
develop     # 開発ベースブランチ
feature/*   # 機能開発
fix/*       # バグ修正
```

### コミットメッセージ形式

```
feat: 機能追加の説明
fix: バグ修正の説明
refactor: リファクタリングの説明
chore: ビルド・設定変更
docs: ドキュメント更新
```

### プッシュのタイミング

| タイミング | 対応 |
|-----------|------|
| 機能の実装が完了したとき | 必ずコミット＆プッシュ |
| バグを修正したとき | 必ずコミット＆プッシュ |
| 作業を中断・終了するとき | 必ずコミット＆プッシュ |
| ファイルを追加・削除したとき | 必ずコミット＆プッシュ |

### 注意事項

- `.env` は絶対にコミットしない（`.gitignore` で除外済みであることを毎回確認）
- `main` ブランチへの直接プッシュは禁止。必ず Pull Request を経由する
- `git push --force` は原則禁止

## セキュリティ注意事項

- `.env` ファイルは絶対にコミットしない
- Supabase の `service_role` キーはサーバーサイドのみで使用（フロントエンド不可）
- RLS が全テーブルで有効になっていることを必ず確認すること
- XSS 対策: ユーザー入力を直接 `innerHTML` に渡さない
