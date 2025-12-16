import * as fs from 'fs';
import * as path from 'path';
import { Express, Request, Response } from 'express';
import { RouteConfig, RoutesConfigFile } from './types';
import { ResponseHandler } from './response-handler';

/**
 * ルートローダー
 * 設定ファイルの読み込みとコード定義からのルート追加を管理
 */
export class RouteLoader {
  private routes: RouteConfig[] = [];

  /**
   * 設定ファイルからルートを読み込む
   * @param configPath 設定ファイルのパス
   */
  loadFromFile(configPath: string): void {
    const absolutePath = path.isAbsolute(configPath)
      ? configPath
      : path.join(process.cwd(), configPath);

    if (!fs.existsSync(absolutePath)) {
      throw new Error(`設定ファイルが見つかりません: ${absolutePath}`);
    }

    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    let config: RoutesConfigFile;

    try {
      config = JSON.parse(fileContent);
    } catch (parseError) {
      throw new Error(`設定ファイルのJSONパースに失敗しました: ${absolutePath}`);
    }

    if (!config.routes || !Array.isArray(config.routes)) {
      throw new Error('設定ファイルに routes 配列が見つかりません');
    }

    this.routes.push(...config.routes);
  }

  /**
   * コードからルートを追加
   * @param routeConfig ルート設定
   */
  addRoute(routeConfig: RouteConfig): void {
    this.routes.push(routeConfig);
  }

  /**
   * 複数のルートを一度に追加
   * @param routeConfigs ルート設定の配列
   */
  addRoutes(routeConfigs: RouteConfig[]): void {
    this.routes.push(...routeConfigs);
  }

  /**
   * Expressアプリケーションにルートを登録
   * @param app Expressアプリケーション
   */
  registerRoutes(app: Express): void {
    for (const route of this.routes) {
      const handler = async (req: Request, res: Response) => {
        await ResponseHandler.handleResponse(route.response, req, res, route.statusCode);
      };

      // HTTPメソッドに応じてルートを登録
      switch (route.method.toUpperCase()) {
        case 'GET':
          app.get(route.path, handler);
          break;
        case 'POST':
          app.post(route.path, handler);
          break;
        case 'PUT':
          app.put(route.path, handler);
          break;
        case 'DELETE':
          app.delete(route.path, handler);
          break;
        case 'PATCH':
          app.patch(route.path, handler);
          break;
        case 'OPTIONS':
          app.options(route.path, handler);
          break;
        case 'HEAD':
          app.head(route.path, handler);
          break;
        default:
          console.warn(`未サポートのHTTPメソッド: ${route.method} (${route.path})`);
      }
    }
  }

  /**
   * 登録されているルートの一覧を取得
   * @returns ルート設定の配列
   */
  getRoutes(): RouteConfig[] {
    return [...this.routes];
  }

  /**
   * すべてのルートをクリア
   */
  clearRoutes(): void {
    this.routes = [];
  }
}

