/**
 * HTTPメソッドの型定義
 */
export type HttpMethod = 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' | 'OPTIONS' | 'HEAD';

/**
 * レスポンスタイプ
 */
export type ResponseType = 'file' | 'object';

/**
 * ファイルベースのレスポンス設定
 */
export interface FileResponseConfig {
  type: 'file';
  path: string;
}

/**
 * オブジェクトベースのレスポンス設定
 */
export interface ObjectResponseConfig {
  type: 'object';
  data: any;
}

/**
 * レスポンス設定のユニオン型
 */
export type ResponseConfig = FileResponseConfig | ObjectResponseConfig;

/**
 * ルート設定
 */
export interface RouteConfig {
  /** ルートパス（動的パラメータ対応: /users/:id） */
  path: string;
  /** HTTPメソッド */
  method: HttpMethod;
  /** HTTPステータスコード */
  statusCode: number;
  /** レスポンス設定 */
  response: ResponseConfig;
}

/**
 * 設定ファイルの形式
 */
export interface RoutesConfigFile {
  routes: RouteConfig[];
}

