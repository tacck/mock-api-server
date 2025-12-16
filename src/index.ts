import { createMockServer } from './server';
import * as path from 'path';

/**
 * エントリーポイント
 * 設定ファイルからルートを読み込んでサーバーを起動
 */
function main() {
  const server = createMockServer();
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  const configPath = process.env.CONFIG_PATH || './config/routes.json';

  try {
    // 設定ファイルからルートを読み込む
    server.loadRoutesFromFile(configPath);
    
    // サーバーを起動
    server.start(port);
  } catch (error) {
    console.error('サーバー起動エラー:', error);
    process.exit(1);
  }
}

// メイン関数を実行
main();

