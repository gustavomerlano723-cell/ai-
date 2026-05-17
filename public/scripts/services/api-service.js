/**
 * 文件名称：public/scripts/services/api-service.js
 * 文件作用：封装前端访问后端接口的请求逻辑。
 */

/**
 * 统一发送 JSON 请求。
 * @param {string} url 接口地址
 * @param {object} payload 请求体
 * @returns {Promise<any>}
 */
async function postJson(url, payload) {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    },
    body: JSON.stringify(payload)
  });

  const responseJson = await response.json();

  if (!response.ok || !responseJson.success) {
    throw new Error(responseJson.message || '请求失败，请稍后再试。');
  }

  return responseJson.data;
}

/**
 * 统一发起 GET JSON 请求。
 * @param {string} url 接口地址
 * @returns {Promise<any>}
 */
async function getJson(url) {
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json; charset=utf-8'
    }
  });

  const responseJson = await response.json();

  if (!response.ok || !responseJson.success) {
    throw new Error(responseJson.message || '请求失败，请稍后再试。');
  }

  return responseJson.data;
}

/**
 * 获取下一道追问。
 * @param {object} answers 当前已填写答案
 * @param {string} module 当前命理模块
 * @returns {Promise<any>}
 */
export function fetchNextQuestion(answers, module = 'meihua') {
  return postJson('/api/fortune/next-question', {
    answers,
    module
  });
}

/**
 * 获取命理解读结果。
 * @param {object} answers 当前已填写答案
 * @param {string} module 当前命理模块
 * @returns {Promise<any>}
 */
export function fetchInterpretation(answers, module = 'meihua') {
  return postJson('/api/fortune/interpret', {
    answers,
    module
  });
}

/**
 * 对当前解读结果继续追问。
 * @param {object} payload 追问参数
 * @returns {Promise<any>}
 */
export function fetchFollowUpAnswer(payload) {
  return postJson('/api/fortune/follow-up', payload);
}

/**
 * 读取前端可安全使用的运行配置。
 * @returns {Promise<any>}
 */
export function fetchPublicRuntimeConfig() {
  return getJson('/api/config/public');
}
