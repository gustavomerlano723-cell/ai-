/**
 * 文件名称：src/controllers/fortune-controller.js
 * 文件作用：承接命理相关接口请求，并调用业务服务返回结果。
 */

import {
  answerFollowUp,
  generateInterpretation,
  getNextQuestion
} from '../services/fortune-service.js';
import {
  readJsonBody,
  sendBadRequest,
  sendJson,
  sendServerError
} from '../utils/http.js';

/**
 * 统一清洗前端传入的会话记录，避免把无效数据带入模型。
 * @param {unknown} rawHistory 前端传入的消息历史
 * @returns {Array<{role: string, content: string}>}
 */
function sanitizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) {
    return [];
  }

  return rawHistory
    .map((item) => ({
      role: typeof item?.role === 'string' ? item.role.trim() : '',
      content: typeof item?.content === 'string' ? item.content.trim() : ''
    }))
    .filter((item) => item.role && item.content)
    .slice(-6);
}

/**
 * 获取下一道追问。
 * @param {import('node:http').IncomingMessage} req HTTP 请求对象
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {object} config 服务端运行配置
 */
export async function handleNextQuestion(req, res, config) {
  try {
    const payload = await readJsonBody(req);
    const module = typeof payload.module === 'string' ? payload.module.trim() : 'meihua';
    
    const data = await getNextQuestion({
      answers: payload.answers,
      config,
      module
    });

    sendJson(res, 200, {
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      sendBadRequest(res, '请求体不是合法的 JSON。');
      return;
    }

    sendServerError(res, error);
  }
}

/**
 * 生成命理解读。
 * @param {import('node:http').IncomingMessage} req HTTP 请求对象
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {object} config 服务端运行配置
 */
export async function handleInterpretation(req, res, config) {
  try {
    const payload = await readJsonBody(req);

    if (!payload.answers || typeof payload.answers !== 'object') {
      sendBadRequest(res, '缺少测算信息，暂时无法生成解读。');
      return;
    }

    const module = typeof payload.module === 'string' ? payload.module.trim() : 'meihua';

    const data = await generateInterpretation({
      answers: payload.answers,
      config,
      module
    });

    sendJson(res, 200, {
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      sendBadRequest(res, '请求体不是合法的 JSON。');
      return;
    }

    if (error instanceof Error) {
      sendBadRequest(res, error.message);
      return;
    }

    sendServerError(res, error);
  }
}

/**
 * 对解读结果做追问答疑。
 * @param {import('node:http').IncomingMessage} req HTTP 请求对象
 * @param {import('node:http').ServerResponse} res HTTP 响应对象
 * @param {object} config 服务端运行配置
 */
export async function handleFollowUp(req, res, config) {
  try {
    const payload = await readJsonBody(req);
    const userQuestion = typeof payload.question === 'string' ? payload.question.trim() : '';

    if (!userQuestion) {
      sendBadRequest(res, '请输入想继续追问的问题。');
      return;
    }

    const module = typeof payload.module === 'string' ? payload.module.trim() : 'meihua';

    const data = await answerFollowUp({
      answers: payload.answers,
      reading: payload.reading,
      question: userQuestion,
      history: sanitizeHistory(payload.history),
      config,
      module
    });

    sendJson(res, 200, {
      success: true,
      data
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      sendBadRequest(res, '请求体不是合法的 JSON。');
      return;
    }

    if (error instanceof Error) {
      sendBadRequest(res, error.message);
      return;
    }

    sendServerError(res, error);
  }
}