/**
 * 文件名称：src/utils/http.js
 * 文件作用：封装 HTTP 请求体读取与统一响应输出。
 */

// 统一响应头，默认禁止缓存，符合“退出后清除信息”的产品要求。
const DEFAULT_HEADERS = {
  'Cache-Control': 'no-store, max-age=0',
  Pragma: 'no-cache',
  Expires: '0',
  'X-Content-Type-Options': 'nosniff'
};

/**
 * 读取 JSON 请求体。
 * @param {import('node:http').IncomingMessage} req HTTP 请求对象
 * @returns {Promise<any>}
 */
export async function readJsonBody(req) {
  const chunks = [];
  let bodyLength = 0;

  for await (const chunk of req) {
    bodyLength += chunk.length;

    if (bodyLength > 1024 * 1024) {
      throw new Error('请求体过大，请缩短输入内容后重试。');
    }

    chunks.push(chunk);
  }

  const rawText = Buffer.concat(chunks).toString('utf-8').trim();

  if (!rawText) {
    return {};
  }

  return JSON.parse(rawText);
}

/**
 * 返回 JSON 响应。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {number} statusCode HTTP 状态码
 * @param {any} payload 响应数据
 */
export function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    ...DEFAULT_HEADERS
  });
  res.end(JSON.stringify(payload));
}

/**
 * 返回 400 错误。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {string} message 错误消息
 */
export function sendBadRequest(res, message) {
  sendJson(res, 400, {
    success: false,
    message
  });
}

/**
 * 返回 404 错误。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {string} message 错误消息
 */
export function sendNotFound(res, message) {
  sendJson(res, 404, {
    success: false,
    message
  });
}

/**
 * 返回 405 错误。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {string} message 错误消息
 */
export function sendMethodNotAllowed(res, message) {
  sendJson(res, 405, {
    success: false,
    message
  });
}

/**
 * 返回 500 错误。
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {unknown} error 异常对象
 */
export function sendServerError(res, error) {
  console.error(error);

  sendJson(res, 500, {
    success: false,
    message: error instanceof Error ? error.message : '服务异常，请稍后重试。'
  });
}
