/**
 * 文件名称：public/scripts/services/supabase-service.js
 * 文件作用：在前端缓存 Supabase 公开配置，并封装基础 REST 请求能力。
 */

import { fetchPublicRuntimeConfig } from './api-service.js';

// 仅缓存公开配置，不保存任何敏感信息。
let supabaseConfig = {
  enabled: false,
  url: '',
  publishableKey: ''
};

/**
 * 拉取并缓存前端运行所需的 Supabase 公开配置。
 * @returns {Promise<{ enabled: boolean, url: string, publishableKey: string }>}
 */
export async function loadSupabaseConfig() {
  const runtimeConfig = await fetchPublicRuntimeConfig();
  supabaseConfig = runtimeConfig.supabase || {
    enabled: false,
    url: '',
    publishableKey: ''
  };
  return supabaseConfig;
}

/**
 * 获取当前已缓存的 Supabase 配置。
 * @returns {{ enabled: boolean, url: string, publishableKey: string }}
 */
export function getSupabaseConfig() {
  return { ...supabaseConfig };
}

/**
 * 判断前端是否已拿到可用的 Supabase 配置。
 * @returns {boolean}
 */
export function isSupabaseReady() {
  return Boolean(supabaseConfig.enabled && supabaseConfig.url && supabaseConfig.publishableKey);
}

/**
 * 统一发起面向 Supabase REST 的请求。
 * 当前项目先只完成连接配置，具体表读写可继续基于此方法扩展。
 * @param {string} resourcePath 资源路径，例如 `rest/v1/demo_table`
 * @param {{ method?: string, body?: any, headers?: Record<string, string> }} options 请求配置
 * @returns {Promise<any>}
 */
export async function requestSupabase(resourcePath, options = {}) {
  if (!isSupabaseReady()) {
    throw new Error('Supabase 尚未完成初始化。');
  }

  const requestUrl = `${supabaseConfig.url.replace(/\/+$/u, '')}/${resourcePath.replace(/^\/+/u, '')}`;
  const response = await fetch(requestUrl, {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      apikey: supabaseConfig.publishableKey,
      Authorization: `Bearer ${supabaseConfig.publishableKey}`,
      ...(options.headers || {})
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || 'Supabase 请求失败。');
  }

  const responseText = await response.text();

  if (!responseText) {
    return null;
  }

  try {
    return JSON.parse(responseText);
  } catch {
    return responseText;
  }
}
