import * as fs from 'fs';
import * as path from 'path';
import { ResponseConfig } from './types';
import { Request, Response } from 'express';

/**
 * レスポンスハンドラー
 * JSONファイルの読み込みとオブジェクトレスポンスの処理を行う
 */
export class ResponseHandler {
  /**
   * レスポンスを生成して返す
   * @param responseConfig レスポンス設定
   * @param req Expressリクエストオブジェクト（パスパラメータ取得用）
   * @param res Expressレスポンスオブジェクト
   * @param statusCode HTTPステータスコード
   */
  static async handleResponse(
    responseConfig: ResponseConfig,
    req: Request,
    res: Response,
    statusCode: number
  ): Promise<void> {
    try {
      if (responseConfig.type === 'file') {
        await this.handleFileResponse(responseConfig.path, req, res, statusCode);
      } else {
        this.handleObjectResponse(responseConfig.data, req, res, statusCode);
      }
    } catch (error) {
      console.error('レスポンス生成エラー:', error);
      res.status(500).json({ error: 'レスポンス生成に失敗しました', details: String(error) });
    }
  }

  /**
   * ファイルベースのレスポンスを処理
   * @param filePath JSONファイルのパス
   * @param req Expressリクエストオブジェクト
   * @param res Expressレスポンスオブジェクト
   * @param statusCode HTTPステータスコード
   */
  private static async handleFileResponse(
    filePath: string,
    req: Request,
    res: Response,
    statusCode: number
  ): Promise<void> {
    // 相対パスの場合はプロジェクトルートからのパスとして扱う
    const absolutePath = path.isAbsolute(filePath)
      ? filePath
      : path.join(process.cwd(), filePath);

    // ファイルの存在確認
    if (!fs.existsSync(absolutePath)) {
      throw new Error(`ファイルが見つかりません: ${absolutePath}`);
    }

    // JSONファイルを読み込む
    const fileContent = fs.readFileSync(absolutePath, 'utf-8');
    let responseData: any;

    try {
      responseData = JSON.parse(fileContent);
    } catch (parseError) {
      throw new Error(`JSONのパースに失敗しました: ${absolutePath}`);
    }

    // パスパラメータを置換（必要に応じて）
    responseData = this.replacePathParams(responseData, req.params);

    res.status(statusCode).json(responseData);
  }

  /**
   * オブジェクトベースのレスポンスを処理
   * @param data レスポンスデータ
   * @param req Expressリクエストオブジェクト
   * @param res Expressレスポンスオブジェクト
   * @param statusCode HTTPステータスコード
   */
  private static handleObjectResponse(
    data: any,
    req: Request,
    res: Response,
    statusCode: number
  ): void {
    // パスパラメータを置換（必要に応じて）
    const responseData = this.replacePathParams(data, req.params);
    res.status(statusCode).json(responseData);
  }

  /**
   * レスポンスデータ内のパスパラメータを置換
   * 文字列内の `:paramName` を実際の値に置き換える
   * @param data レスポンスデータ
   * @param params パスパラメータ
   * @returns 置換後のデータ
   */
  private static replacePathParams(data: any, params: Record<string, string>): any {
    if (data === null || data === undefined) {
      return data;
    }

    if (typeof data === 'string') {
      // 文字列内の `:paramName` を置換
      let result = data;
      for (const [key, value] of Object.entries(params)) {
        result = result.replace(new RegExp(`:${key}`, 'g'), value);
      }
      return result;
    }

    if (Array.isArray(data)) {
      return data.map(item => this.replacePathParams(item, params));
    }

    if (typeof data === 'object') {
      const result: any = {};
      for (const [key, value] of Object.entries(data)) {
        result[key] = this.replacePathParams(value, params);
      }
      return result;
    }

    return data;
  }
}

