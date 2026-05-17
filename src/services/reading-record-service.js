/**
 * 文件名称：src/services/reading-record-service.js
 * 文件作用：负责把命理解读结果保存到 Supabase，避免把落库逻辑散落在业务流程中。
 */

import crypto from 'node:crypto';
import { requestSupabase } from './supabase-service.js';

/**
 * 统一清洗模块标识，避免写入无效值。
 * @param {string} module 当前命理模块
 * @returns {string}
 */
function normalizeModule(module) {
  return typeof module === 'string' && module.trim() ? module.trim() : 'meihua';
}

/**
 * 清洗解读分析数组，确保数据库中结构稳定。
 * @param {unknown} analysis 原始分析数据
 * @returns {Array<{title: string, content: string}>}
 */
function sanitizeAnalysis(analysis) {
  if (!Array.isArray(analysis)) {
    return [];
  }

  return analysis
    .map((item) => ({
      title: typeof item?.title === 'string' ? item.title.trim() : '',
      content: typeof item?.content === 'string' ? item.content.trim() : ''
    }))
    .filter((item) => item.title || item.content);
}

/**
 * 清洗建议列表，避免混入非字符串内容。
 * @param {unknown} advice 原始建议数据
 * @returns {string[]}
 */
function sanitizeAdvice(advice) {
  if (!Array.isArray(advice)) {
    return [];
  }

  return advice
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter(Boolean);
}

/**
 * 构造可直接入库的测算记录。
 * @param {object} params 参数对象
 * @param {string} params.module 命理模块
 * @param {object} params.answers 用户答案
 * @param {object} params.reading 解读结果
 * @returns {object}
 */
function buildRecordPayload({ module, answers, reading }) {
  return {
    id: crypto.randomUUID(),
    module: normalizeModule(module),
    answers: answers && typeof answers === 'object' ? answers : {},
    core_result: typeof reading?.coreResult === 'string' ? reading.coreResult.trim() : '',
    analysis: sanitizeAnalysis(reading?.analysis),
    advice: sanitizeAdvice(reading?.advice),
    created_at: new Date().toISOString()
  };
}

/**
 * 保存测算记录到 Supabase。
 * 当前只做匿名记录落库，不依赖登录态，也不写入任何硬编码凭证。
 * @param {object} params 参数对象
 * @param {object} params.config 服务端配置
 * @param {string} params.module 命理模块
 * @param {object} params.answers 用户答案
 * @param {object} params.reading 解读结果
 * @returns {Promise<{ recordId: string, saved: boolean }>}
 */
export async function saveReadingRecord({ config, module, answers, reading }) {
  if (!config?.supabaseEnabled) {
    return {
      recordId: '',
      saved: false
    };
  }

  const recordPayload = buildRecordPayload({
    module,
    answers,
    reading
  });

  await requestSupabase(config, 'rest/v1/fortune_readings', {
    method: 'POST',
    headers: {
      Prefer: 'return=minimal'
    },
    body: recordPayload
  });

  return {
    recordId: recordPayload.id,
    saved: true
  };
}
