import express, { Express } from 'express';
import { RouteConfig } from './types';
import { RouteLoader } from './route-loader';

/**
 * モックサーバークラス
 */
export class MockServer {
  private app: Express;
  private routeLoader: RouteLoader;
  private port: number | null = null;

  constructor() {
    this.app = express();
    this.routeLoader = new RouteLoader();

    // JSONボディパーサーを設定
    this.app.use(express.json());
    this.app.use(express.urlencoded({ extended: true }));

    // CORSを有効化（開発用）
    this.app.use((req, res, next) => {
      res.header('Access-Control-Allow-Origin', '*');
      res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, PATCH, OPTIONS');
      res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      if (req.method === 'OPTIONS') {
        res.sendStatus(200);
      } else {
        next();
      }
    });
  }

  /**
   * ルートを追加（コード定義方式）
   * @param routeConfig ルート設定
   */
  addRoute(routeConfig: RouteConfig): void {
    this.routeLoader.addRoute(routeConfig);
  }

  /**
   * 複数のルートを一度に追加
   * @param routeConfigs ルート設定の配列
   */
  addRoutes(routeConfigs: RouteConfig[]): void {
    this.routeLoader.addRoutes(routeConfigs);
  }

  /**
   * 設定ファイルからルートを読み込む
   * @param configPath 設定ファイルのパス
   */
  loadRoutesFromFile(configPath: string): void {
    this.routeLoader.loadFromFile(configPath);
  }

  /**
   * Expressアプリケーションインスタンスを取得
   * @returns Expressアプリケーション
   */
  getApp(): Express {
    return this.app;
  }

  /**
   * サーバーを起動
   * @param port ポート番号（デフォルト: 3000）
   * @param callback 起動時のコールバック関数
   */
  start(port: number = 3000, callback?: () => void): void {
    // ルートを登録
    this.routeLoader.registerRoutes(this.app);

    this.port = port;
    this.app.listen(port, () => {
      console.log(`モックサーバーが起動しました: http://localhost:${port}`);
      console.log(`登録されたルート数: ${this.routeLoader.getRoutes().length}`);
      
      // 登録されたルートを表示
      const routes = this.routeLoader.getRoutes();
      if (routes.length > 0) {
        console.log('\n登録されたルート:');
        routes.forEach(route => {
          console.log(`  ${route.method} ${route.path} -> ${route.statusCode}`);
        });
      }

      if (callback) {
        callback();
      }
    });
  }

  /**
   * サーバーを停止
   */
  stop(): void {
    // Expressサーバーの停止処理は実装が複雑なため、
    // 実際の停止は外部から制御することを想定
    console.log('サーバーを停止します');
  }
}

/**
 * モックサーバーのインスタンスを作成
 * @returns MockServerインスタンス
 */
export function createMockServer(): MockServer {
  return new MockServer();
}

