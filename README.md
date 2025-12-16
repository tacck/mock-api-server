# Mock API Server

TypeScriptで動作するREST APIモックサーバーです。パスの指定やレスポンス・ステータスコードを簡単にカスタマイズでき、ローカルのJSONファイルまたはコードで定義したオブジェクトをレスポンスとして返すことができます。

## 特徴

- ✅ **柔軟なルート定義**: 設定ファイル（JSON）またはTypeScriptコードでルートを定義可能
- ✅ **動的ルーティング**: パスパラメータ（`:id`など）に対応
- ✅ **複数のレスポンス形式**: JSONファイルまたはオブジェクトでレスポンスを返却
- ✅ **カスタマイズ可能なステータスコード**: 各ルートで任意のHTTPステータスコードを設定可能
- ✅ **主要HTTPメソッド対応**: GET, POST, PUT, DELETE, PATCH, OPTIONS, HEADに対応
- ✅ **CORS設定済み**: 開発環境での使用を想定したCORS設定

## インストール

```bash
npm install
```

## 使用方法

### 1. 設定ファイル方式（推奨）

設定ファイル（`config/routes.json`）にルートを定義してサーバーを起動します。

```bash
npm start
```

環境変数でポート番号と設定ファイルのパスを指定できます：

```bash
PORT=3000 CONFIG_PATH=./config/routes.json npm start
```

### 2. コード定義方式

TypeScriptコードから直接ルートを定義してサーバーを起動します。

```typescript
import { createMockServer } from './src/server';

const server = createMockServer();

// ルートを追加
server.addRoute({
  path: '/api/custom/:id',
  method: 'GET',
  statusCode: 200,
  response: {
    type: 'object',
    data: { 
      id: ':id', 
      name: 'カスタムデータ',
      message: 'パスパラメータ :id が自動的に置換されます'
    }
  }
});

// 複数のルートを一度に追加
server.addRoutes([
  {
    path: '/api/products',
    method: 'GET',
    statusCode: 200,
    response: {
      type: 'file',
      path: './responses/products.json'
    }
  },
  {
    path: '/api/products/:id',
    method: 'GET',
    statusCode: 200,
    response: {
      type: 'object',
      data: { id: ':id', name: '商品名' }
    }
  }
]);

// サーバーを起動
server.start(3000);
```

## 設定ファイルの形式

設定ファイル（`config/routes.json`）は以下の形式で記述します：

```json
{
  "routes": [
    {
      "path": "/api/users/:id",
      "method": "GET",
      "statusCode": 200,
      "response": {
        "type": "file",
        "path": "./responses/user.json"
      }
    },
    {
      "path": "/api/users",
      "method": "POST",
      "statusCode": 201,
      "response": {
        "type": "object",
        "data": {
          "id": 1,
          "name": "新規ユーザー",
          "email": "newuser@example.com"
        }
      }
    }
  ]
}
```

### ルート設定の項目

- **path** (string): ルートパス。動的パラメータは `:id` のようにコロンで始まる名前で指定します
- **method** (string): HTTPメソッド。`GET`, `POST`, `PUT`, `DELETE`, `PATCH`, `OPTIONS`, `HEAD` が使用可能
- **statusCode** (number): HTTPステータスコード（例: 200, 201, 404, 500）
- **response** (object): レスポンス設定
  - **type** (string): `"file"` または `"object"`
  - **path** (string): `type` が `"file"` の場合、JSONファイルのパス（相対パスまたは絶対パス）
  - **data** (any): `type` が `"object"` の場合、返却するデータオブジェクト

## パスパラメータの使用

パスパラメータ（`:id`など）を使用すると、リクエストのパラメータ値がレスポンスデータ内の `:パラメータ名` に自動的に置換されます。

### 例

**ルート定義:**
```json
{
  "path": "/api/users/:id",
  "method": "GET",
  "statusCode": 200,
  "response": {
    "type": "object",
    "data": {
      "id": ":id",
      "name": "ユーザー :id",
      "url": "https://example.com/users/:id"
    }
  }
}
```

**リクエスト:**
```
GET /api/users/123
```

**レスポンス:**
```json
{
  "id": "123",
  "name": "ユーザー 123",
  "url": "https://example.com/users/123"
}
```

## プロジェクト構成

```
mock-api-server/
├── src/
│   ├── index.ts           # エントリーポイント
│   ├── server.ts          # サーバーメインロジック
│   ├── route-loader.ts    # ルートローダー
│   ├── response-handler.ts # レスポンスハンドラー
│   └── types.ts           # 型定義
├── config/
│   └── routes.json        # ルート設定ファイル（サンプル）
├── responses/             # JSONレスポンスファイル用ディレクトリ
│   ├── user.json
│   ├── users.json
│   └── post.json
├── package.json
├── tsconfig.json
└── README.md
```

## APIリファレンス

### `createMockServer()`

モックサーバーのインスタンスを作成します。

```typescript
import { createMockServer } from './src/server';

const server = createMockServer();
```

### `server.addRoute(routeConfig: RouteConfig)`

単一のルートを追加します。

```typescript
server.addRoute({
  path: '/api/users/:id',
  method: 'GET',
  statusCode: 200,
  response: {
    type: 'file',
    path: './responses/user.json'
  }
});
```

### `server.addRoutes(routeConfigs: RouteConfig[])`

複数のルートを一度に追加します。

```typescript
server.addRoutes([
  { /* ルート設定1 */ },
  { /* ルート設定2 */ }
]);
```

### `server.loadRoutesFromFile(configPath: string)`

設定ファイルからルートを読み込みます。

```typescript
server.loadRoutesFromFile('./config/routes.json');
```

### `server.start(port?: number, callback?: () => void)`

サーバーを起動します。

```typescript
server.start(3000, () => {
  console.log('サーバーが起動しました');
});
```

### `server.getApp(): Express`

Expressアプリケーションインスタンスを取得します。カスタムミドルウェアを追加する場合などに使用します。

```typescript
const app = server.getApp();
app.use(/* カスタムミドルウェア */);
```

## サンプル

プロジェクトには以下のサンプルが含まれています：

- `config/routes.json`: ルート設定のサンプル
- `responses/user.json`: ユーザー情報のサンプル
- `responses/users.json`: ユーザー一覧のサンプル
- `responses/post.json`: 投稿情報のサンプル

## ビルド

TypeScriptをJavaScriptにコンパイルする場合：

```bash
npm run build
```

コンパイル後のファイルは `dist/` ディレクトリに出力されます。

## 開発

開発モードでサーバーを起動：

```bash
npm run dev
```

## ライセンス

MIT

## 将来の拡張機能

以下の機能を将来的に追加することを検討しています：

### リクエストボディの検証
- リクエストボディの内容を検証し、条件に応じて異なるレスポンスを返す機能
- JSONスキーマによるバリデーション

### レスポンスの遅延設定
- 各ルートでレスポンスの遅延時間を設定可能にする機能
- ネットワーク遅延のシミュレーションに有用

### 条件付きレスポンス
- リクエストの内容（ヘッダー、クエリパラメータ、ボディなど）に応じてレスポンスを動的に変更する機能
- 複数のレスポンスパターンを定義し、条件に応じて選択

### ログ機能
- リクエストとレスポンスのログ出力機能
- リクエスト履歴の保存と確認機能
- ログレベルの設定

### 認証・認可機能
- APIキー、JWTトークンなどの認証機能
- 認証状態に応じたレスポンスの分岐

### エラーレスポンスのシミュレーション
- エラーレスポンスを簡単に設定できる機能
- ランダムエラーの発生設定

### レスポンステンプレート機能
- より高度なテンプレート機能（Handlebars、Mustacheなど）
- 動的なデータ生成（Faker.jsとの統合など）

### Web UI
- ブラウザからルートを管理できるWebインターフェース
- リクエスト履歴の可視化
- ルート設定のGUI編集

### 設定ファイルのホットリロード
- 設定ファイルの変更を検知して自動的に再読み込みする機能
- サーバー再起動なしでルート設定を更新

### 複数の設定ファイル対応
- 複数の設定ファイルを読み込んで統合する機能
- 環境ごとの設定ファイル（development.json, production.jsonなど）

### ミドルウェアプラグインシステム
- カスタムミドルウェアを簡単に追加できるプラグインシステム
- コミュニティによる拡張機能の共有
