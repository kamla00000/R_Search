# RepositorySearch

GitHubリポジトリを検索・管理するダッシュボードアプリケーション。

## 技術スタック

| カテゴリ | 技術 |
|---|---|
| フレームワーク | Next.js 16.2 (App Router) |
| 言語 | TypeScript 5 |
| スタイリング | Tailwind CSS v4 |
| UIユーティリティ | clsx, tailwind-merge, class-variance-authority |
| アイコン | lucide-react |
| テスト | Vitest + React Testing Library |
| API | GitHub REST API v3 |

## 機能

- **リポジトリ検索** — キーワードでGitHubリポジトリを検索、無限スクロールで一覧表示
- **フィルター** — 検索対象（リポジトリ／作者／タグ）のチェックボックスによる選択、言語フィルター、Star／Fork／Issue順ソート（昇降順）、AND／OR検索切替
- **検索履歴** — 過去の検索キーワードをサジェスト表示（localStorage 永続化）
- **リポジトリ詳細** — リポジトリ名、オーナーアイコン、言語、Star数、Watcher数、Fork数、Issue数を表示（専用ページ）。同オーナーの他リポジトリ一覧付き
- **お気に入り** — ♡ボタンでリポジトリ／作者をお気に入り登録、localStorage に永続化。お気に入りページではリポジトリ・作者の2タブで管理
- **スクロール位置復元** — 詳細ページから検索結果に戻ったとき、離脱前のスクロール位置を復元
- **ダッシュボードレイアウト** — サイドバー + ヘッダーのダッシュボード型UI、グラデーションアニメーション背景

## 検索仕様

### 検索対象（複数選択可・最低1つ必須）

| チェック | 説明 | 生成クエリ例 |
|---|---|---|
| リポジトリ | リポジトリ名にキーワードを含むものを検索 | `python in:name` |
| 作者 | そのユーザー名が所有するリポジトリを検索 | `user:python` |
| タグ | そのトピックが付いたリポジトリを検索 | `topic:python` |

複数チェック時は各クエリを並列実行し、結果をマージ・重複除去して返します。

### AND / OR 検索

複数キーワードを入力した場合の動作を切り替えられます。

| モード | 動作 |
|---|---|
| OR（デフォルト） | いずれかのキーワードにマッチするものを表示 |
| AND | すべてのキーワードにマッチするものを表示 |

### 言語フィルター

以下20言語から絞り込みが可能です。

JavaScript / TypeScript / Python / Go / Rust / Java / C++ / C / C# / Ruby / Swift / Kotlin / PHP / HTML / CSS / Shell / R / Scala / Dart / Elixir

### ソート

Star・Fork・Issue の3項目でソートできます。同じボタンを繰り返しクリックすることで降順→昇順→解除のサイクルで切り替わります。

### 手動修飾子

`topic:` `user:` `org:` `language:` `stars:` `in:` など GitHub Search API のクエリ修飾子を直接入力した場合、AND/OR変換を行わずそのままAPIに渡します。

### 検索結果

- 1ページあたり50件、無限スクロールで自動フェッチ
- 最大1000件まで表示（GitHub API の上限）
- 同一条件での再訪問時はメモリキャッシュから即時復元（APIリクエストなし）

### 検索履歴

過去の検索キーワードをlocalStorageに保存し、検索バーにサジェスト表示します。

---

## お気に入り仕様

### 登録できるもの

| 種別 | 登録方法 | 保存先 |
|---|---|---|
| リポジトリ | 検索結果カードまたはリポジトリ詳細ページの ♡ ボタン | localStorage |
| 作者 | 検索結果カードのアバター横の ♡ ボタン、または詳細ページ | localStorage |

### お気に入りページ（`/favorites`）

- **リポジトリタブ** — お気に入り登録したリポジトリを一覧表示
- **作者タブ** — お気に入り登録した作者を一覧表示。各作者カードにはお気に入りリポジトリのうち同作者のものが付属表示される

### 永続化

localStorageに保存されるため、ブラウザを閉じても登録内容が保持されます。

---

## セットアップ

\`\`\`bash
npm install
\`\`\`

GitHub APIのレート制限を緩和するには（オプション）、Personal Access Token を設定します。

\`\`\`bash
# .env.local
GITHUB_TOKEN=your_github_personal_access_token
\`\`\`

## 開発サーバー起動

\`\`\`bash
npm run dev
\`\`\`

[http://localhost:3000](http://localhost:3000) を開くと自動で検索ページへリダイレクトされます。

## テスト

\`\`\`bash
# 全テスト実行
npm test

# ウォッチモード
npm run test:watch

# カバレッジレポート
npm run test:coverage
\`\`\`

テストは4ファイル計32ケースで構成されています。

| テストファイル | 対象 |
|---|---|
| \`src/__tests__/lib/github.test.ts\` | GitHub APIクライアント（fetch モック） |
| \`src/__tests__/lib/favorites.test.ts\` | localStorage永続化ロジック |
| \`src/__tests__/components/SearchBar.test.tsx\` | 検索フォームのUI・ナビゲーション |
| \`src/__tests__/components/RepoCard.test.tsx\` | リポジトリカードの表示・お気に入り切替 |

## プロジェクト構成

\`\`\`
src/
├── app/
│   ├── layout.tsx              # ルートレイアウト（ダッシュボード構造・背景アニメーション）
│   ├── page.tsx                # / → /search にリダイレクト
│   ├── search/page.tsx         # 検索ページ（サーバーコンポーネント）
│   ├── repo/[owner]/[name]/    # リポジトリ詳細ページ
│   └── favorites/page.tsx      # お気に入り一覧ページ（リポジトリ・作者タブ）
├── components/
│   ├── layout/                 # Sidebar, Header, BackToTop
│   ├── search/                 # SearchBar, FilterBar, RepoCard, InfiniteResults,
│   │                           # CountDisplay, SearchFilterSticky,
│   │                           # FavoriteButton, AuthorFavoriteButton, HeartButton
│   ├── favorites/              # AuthorCard
│   └── repo/                   # BackToSearchLink, ScrollToTop
├── contexts/
│   ├── SearchStateContext.tsx  # 検索件数のグローバル状態
│   └── ToastContext.tsx        # お気に入りの追加・削除をトースト通知
├── hooks/
│   ├── useFavorites.ts         # リポジトリお気に入り（localStorage）
│   └── useAuthorFavorites.ts   # 作者お気に入り（localStorage）
├── lib/
│   ├── github.ts               # GitHub API クライアント
│   ├── favorites.ts            # リポジトリお気に入りユーティリティ（純粋関数）
│   ├── authorFavorites.ts      # 作者お気に入りユーティリティ（純粋関数）
│   ├── searchCache.ts          # 検索結果・スクロール位置のメモリキャッシュ
│   └── utils.ts                # cn(), formatNumber()
└── types/
    └── github.ts               # GitHub API レスポンス型定義
\`\`\`

## 拘った個所

- **ダッシュボード型レイアウト** — 将来的な拡張性を考慮し、サイドバー＋ヘッダーのダッシュボード型UIを採用。新機能のページ追加がサイドバーへのリンク追加だけで完結する構造になっている
- **サーバー/クライアントコンポーネントの分離** — 検索・詳細ページはサーバーコンポーネントとしてGitHub APIを直接呼び出し（SEO・初期表示速度）。お気に入りボタン等のインタラクティブな部分のみクライアントコンポーネント
- **URLベースの状態管理** — 検索クエリ・フィルター・ソート条件はURLの`?q=&target=&lang=&sort=&order=&op=`で管理。ブラウザバック・共有URLが正しく動作する
- **無限スクロール** — 検索結果を全件見ることはまずなく、スターやフォークの降順上位しか使わないケースがほとんどのため、ページネーションではなく追加読み込み形式を採用。`IntersectionObserver` で sentinel 要素を監視し、スクロール末尾で次ページを自動フェッチ（1ページ50件、最大1000件）。重複除去処理を含む
- **検索条件の充実** — 探しているリポジトリにアクセスしやすいよう、検索対象（リポジトリ／作者／タグ）・言語フィルター・ソート・AND/OR切替など多様な絞り込み条件を用意
- **検索結果キャッシュ** — `searchCache` により同一条件での再訪問時はAPIを叩かずメモリキャッシュから即時復元。スクロール位置も併せて保存・復元する
- **エラーハンドリング** — APIエラーをステータスコードで分類（403=レート制限、422=無効クエリ、404=リポジトリ不存在）してユーザーフレンドリーなメッセージを表示
- **リアルタイム検索は非搭載** — GitHub Search API の厳しいレート制限（未認証: 10リクエスト/分）により、入力のたびにAPIを叩くリアルタイム検索は実装していません。検索は検索ボタン押下時のみ実行されます。レート制限を緩和したい場合は Personal Access Token の設定を推奨します（セットアップ参照）
- **検索ターゲットの仕組み** — チェックボックス（リポジトリ・作者・タグ）はターゲットごとに異なる GitHub Search API クエリに変換され、並列実行される

  | チェック | GitHub クエリ例 | 検索対象 |
  |---|---|---|
  | リポジトリ | `python in:name` | リポジトリ名にキーワードを含むもの |
  | 作者 | `user:python` | そのユーザー名が所有するリポジトリ |
  | タグ | `topic:python` | そのトピックが付いたリポジトリ |

  複数チェック時は各クエリを `Promise.allSettled` で並列取得し、結果をマージ・重複除去して返します。なお「リポジトリ」検索は `in:name`（リポジトリ名）のみが対象で、概要（description）やREADMEは含みません

---

## AIの利用について

本プロジェクトは **Claude Code（claude-sonnet-4-6）** を使用して実装しました。利用範囲は設計以外のコーディング、コードレビュー、テスト等の全てです。

### 利用方法

Claude Codeをインタラクティブなペアプログラマーとして使用し、以下の作業を行いました。

#### 設計・アーキテクチャ

- ワイヤーフレームの要件分析とNext.js App Routerを活用した実装戦略の策定
- サーバーコンポーネントとクライアントコンポーネントの分離方針の決定
- URLベースの検索状態管理パターンの設計

#### コード生成

- `create-next-app` でのプロジェクト初期化から依存関係インストールまでの自動化
- TypeScript型定義、APIクライアント、カスタムフック、UI全コンポーネント、テストコードの生成
- Vitest + React Testing Library のテスト環境構築

#### 品質保証

- TypeScript の型安全性を全ファイルで一貫して適用
- アクセシビリティ（aria属性、role属性）の付与

---

## テスト戦略

### テストピラミッド

```
        /\
       /E2E\       未実装（規模的に不要と判断）
      /------\
     / コンポ  \    SearchBar, RepoCard
    / ーネント  \
   /------------\
  /  ユニット    \  github.ts, favorites.ts（純粋関数）
 /--------------\
```

### 方針

- **ユニットテスト（下層）** — 副作用のない純粋関数を対象。fetchモック・localStorageモックで外部依存を排除し、ロジックのみを検証
- **コンポーネントテスト（中層）** — UIの表示とユーザー操作（フォーム送信・お気に入りトグル）を検証。`next/navigation` をモックしてルーティングを制御
- **E2Eテスト（上層）** — 未実装。サーバーサイドの検索ロジックはAPIルートのユニットテストでカバーしているため、現時点では不要と判断

---

## テスト内容と結果

### テスト環境

- **フレームワーク**: Vitest 3 + React Testing Library
- **設定**: `vitest.config.ts`（jsdom 環境、`@testing-library/jest-dom` マッチャー）
- **実行コマンド**: `npm test`

---

### `src/__tests__/lib/favorites.test.ts` — お気に入りロジック

`src/lib/favorites.ts` のlocalStorage永続化ロジックをユニットテスト。外部依存なし、`beforeEach` でlocalStorageをクリアして各テストを独立実行。

| # | テストケース | 概要 |
|---|---|---|
| 1 | getFavorites — 未保存時は空配列を返す | localStorageが空のとき `[]` を返すことを確認 |
| 2 | getFavorites — 保存済みデータを返す | localStorageにセットしたデータを正しく取得できることを確認 |
| 3 | getFavorites — 不正JSONは空配列を返す | `"not-json"` が保存されていても `[]` を返す（クラッシュしない）ことを確認 |
| 4 | saveFavorites — localStorageに書き込む | `saveFavorites()` で2件保存後、localStorageの長さが2件であることを確認 |
| 5 | addFavorite — 新規リポジトリを追加する | 空リストに1件追加後、長さ1・IDが正しいことを確認 |
| 6 | addFavorite — 重複は追加しない | 同じリポジトリを2回 `addFavorite()` しても重複して登録されないことを確認 |
| 7 | addFavorite — localStorageに永続化される | `addFavorite()` 後にlocalStorageキーが存在することを確認 |
| 8 | removeFavorite — IDで削除する | 2件登録後にID=1を削除、残り1件がID=2であることを確認 |
| 9 | removeFavorite — 存在しないIDは無視する | 存在しないID=999で削除しても件数が変わらないことを確認 |
| 10 | isFavorited — 登録済みリポジトリはtrueを返す | `addFavorite()` 後に `isFavorited(1)` が `true` であることを確認 |
| 11 | isFavorited — 未登録リポジトリはfalseを返す | `isFavorited(99)` が `false` であることを確認 |

---

### `src/__tests__/lib/github.test.ts` — GitHub APIクライアント

`src/lib/github.ts` のAPIクライアントをユニットテスト。`vi.stubGlobal("fetch", mockFetch)` でグローバルfetchをモックし、実際のHTTPリクエストを発生させずに動作を検証。

| # | テストケース | 概要 |
|---|---|---|
| 1 | searchRepositories — 正しいURLにfetchする | `https://api.github.com/search/repositories` に `q`/`page`/`per_page` パラメータが含まれることを確認 |
| 2 | searchRepositories — レスポンスを返す | `total_count` と `items` が正しくパースされることを確認 |
| 3 | searchRepositories — 403で GitHubApiError を投げる | API レート制限（403）に対してステータス付きエラーが throw されることを確認 |
| 4 | searchRepositories — 422で GitHubApiError を投げる | 無効なクエリ（422）でエラーが throw されることを確認 |
| 5 | getRepository — 正しいURLにfetchする | `https://api.github.com/repos/facebook/react` が呼ばれることを確認 |
| 6 | getRepository — レスポンスを返す | `name` と `full_name` が正しくパースされることを確認 |
| 7 | getRepository — 404で GitHubApiError を投げる | 存在しないリポジトリ（404）でステータス付きエラーが throw されることを確認 |
| 8 | getRepository — owner/nameをURLエンコードする | `"org/sub"` と `"my repo"` が `%2F` / `%20` にエンコードされることを確認 |

---

### `src/__tests__/components/SearchBar.test.tsx` — 検索フォームUI

`SearchBar` コンポーネントのレンダリングとナビゲーションをテスト。`next/navigation` の `useRouter`/`useSearchParams` をモックし、`router.push` の呼び出し内容を検証。

| # | テストケース | 概要 |
|---|---|---|
| 1 | 検索フォームと検索ボタンが表示される | `role="searchbox"` の入力欄と「検索」ボタンが存在することを確認 |
| 2 | defaultValue がインプットに反映される | `defaultValue="react"` が入力欄の初期値になることを確認 |
| 3 | フォーム送信で /search?q= に遷移する | キーワード入力後のサブミットで `mockPush` が `q=next.js&page=1` を含むURLで呼ばれることを確認 |
| 4 | クエリが空のとき遷移しない | 空文字でサブミットしても `mockPush` が呼ばれないことを確認 |
| 5 | クエリが空白のみのとき遷移しない | 半角スペースのみでサブミットしても `mockPush` が呼ばれないことを確認 |


---

### `src/__tests__/components/RepoCard.test.tsx` — リポジトリカードUI

`RepoCard` コンポーネントの表示とお気に入りトグルをテスト。`next/image` をプレーンな `<img>` にモック、localStorageを各テスト前にクリアして独立実行。

| # | テストケース | 概要 |
|---|---|---|
| 1 | リポジトリ名とオーナー名が表示される | `"react"` と `"facebook"` が画面に存在することを確認 |
| 2 | descriptionが表示される | リポジトリの説明文が正しく表示されることを確認 |
| 3 | 言語が表示される | `"JavaScript"` が表示されることを確認 |
| 4 | スター数が整形表示される | `230000` → `"230.0k"` に変換されて表示されることを確認 |
| 5 | 詳細ページへのリンクが正しい | `href="/repo/facebook/react"` のリンクが存在することを確認 |
| 6 | オーナーアバター画像が表示される | `alt="facebook のアバター"` の `<img>` が正しい `src` を持つことを確認 |
| 7 | お気に入りボタンをクリックするとトグルする | 「お気に入りに追加」ボタンをクリック後、「お気に入りから削除」ボタンに切り替わることを確認 |
| 8 | description が null のとき説明文が表示されない | `description: null` のとき説明文要素が存在しないことを確認 |


---

### テスト結果サマリー

```
 Test Files  4 passed (4)
      Tests  32 passed (32)
   Duration  6.07s
```

| テストファイル | 結果 | 合格 |
|---|---|---|
| `favorites.test.ts` | ✓ | 11 / 11 |
| `github.test.ts` | ✓ | 8 / 8 |
| `SearchBar.test.tsx` | ✓ | 5 / 5 |
| `RepoCard.test.tsx` | ✓ | 8 / 8 |
| **合計** | — | **32 / 32** |

#### テストコードの修正内容

テスト実行時に2件の失敗が検出されたため、合わせてテストコードを修正しました。

| テスト | 原因 | 修正内容 |
|---|---|---|
| SearchBar — renders search input and button | AND/OR切替ボタン（「OR検索中」等）の追加により `/検索/` パターンが複数要素にマッチ | `getByRole("button", { name: /検索/ })` → `getByRole("button", { name: "検索" })` で完全一致に変更 |
| RepoCard — toggles favorite on button click | リポジトリ・作者お気に入りボタンの両方が `"お気に入りに追加"` を含むaria-labelを持ち複数マッチ | `getByRole("button", { name: /お気に入りに追加/ })` → `{ name: "お気に入りに追加" }` で完全一致に変更 |

