/**
 * 文件名称：src/app.js
 * 文件作用：统一处理静态资源请求与 API 路由分发。
 */

import {
  handleFollowUp,
  handleInterpretation,
  handleNextQuestion
} from './controllers/fortune-controller.js';
import { getSupabasePublicConfig } from './services/supabase-service.js';
import {
  sendJson,
  sendMethodNotAllowed,
  sendNotFound,
  sendServerError
} from './utils/http.js';
import { serveStaticAsset } from './utils/static.js';

/**
 * 创建 HTTP 请求处理器。
 * @param {object} config 服务端运行配置
 * @returns {(req: import('node:http').IncomingMessage, res: import('node:http').ServerResponse) => Promise<void>}
 */
export function createRequestHandler(config) {
  return async function requestHandler(req, res) {
    try {
      const requestUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const { pathname } = requestUrl;

      if (pathname === '/api/fortune/next-question') {
        if (req.method !== 'POST') {
          sendMethodNotAllowed(res, '仅支持 POST 请求。');
          return;
        }

        await handleNextQuestion(req, res, config);
        return;
      }

      if (pathname === '/api/fortune/interpret') {
        if (req.method !== 'POST') {
          sendMethodNotAllowed(res, '仅支持 POST 请求。');
          return;
        }

        await handleInterpretation(req, res, config);
        return;
      }

      if (pathname === '/api/fortune/follow-up') {
        if (req.method !== 'POST') {
          sendMethodNotAllowed(res, '仅支持 POST 请求。');
          return;
        }

        await handleFollowUp(req, res, config);
        return;
      }

      if (pathname === '/api/config/public') {
        if (req.method !== 'GET') {
          sendMethodNotAllowed(res, '仅支持 GET 请求。');
          return;
        }

        sendJson(res, 200, {
          success: true,
          message: '公开运行配置读取成功。',
          data: {
            supabase: getSupabasePublicConfig(config)
          }
        });
        return;
      }

      if (pathname.startsWith('/api/')) {
        sendNotFound(res, '接口不存在。');
        return;
      }

      const served = await serveStaticAsset(res, pathname, config.publicDir);

      if (!served) {
        sendNotFound(res, '页面不存在。');
      }
    } catch (error) {
      sendServerError(res, error);
    }
  };
}
