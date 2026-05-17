/**
 * 文件名称：src/services/supabase-service.js
 * 文件作用：封装 Supabase REST 接口的基础配置与通用请求能力，供后端后续扩展数据读写时复用。
 */

/**
 * 读取当前项目的 Supabase 基础配置。
 * @param {object} config 服务端配置对象
 * @returns {{ enabled: boolean, url: string, publishableKey: string }}
 */
export function getSupabasePublicConfig(config) {
  return {
    enabled: Boolean(config?.supabaseEnabled),
    url: config?.supabaseUrl || '',
    publishableKey: config?.supabasePublishableKey || ''
  };
}

/**
 * 构造访问 Supabase REST API 所需的请求头。
 * 这里使用 publishable key，不包含任何服务端私钥。
 * @param {object} config 服务端配置对象
 * @returns {Record<string, string>}
 */
function createSupabaseHeaders(config) {
  const publicConfig = getSupabasePublicConfig(config);

  if (!publicConfig.enabled) {
    throw new Error('Supabase 尚未完成配置。');
  }

  return {
    'Content-Type': 'application/json',
    apikey: publicConfig.publishableKey,
    Authorization: `Bearer ${publicConfig.publishableKey}`
  };
}

/**
 * 统一拼接 Supabase REST 资源地址。
 * @param {object} config 服务端配置对象
 * @param {string} resourcePath 资源路径，例如 `rest/v1/demo_table`
 * @returns {string}
 */
function createSupabaseUrl(config, resourcePath) {
  const publicConfig = getSupabasePublicConfig(config);

  if (!publicConfig.enabled) {
    throw new Error('Supabase 尚未完成配置。');
  }

  return `${publicConfig.url.replace(/\/+$/u, '')}/${resourcePath.replace(/^\/+/u, '')}`;
}

/**
 * 发送通用 Supabase REST 请求。
 * 当前项目暂未直接写入业务数据，这个方法先作为后续数据接入的统一入口。
 * @param {object} config 服务端配置对象
 * @param {string} resourcePath 资源路径
 * @param {{ method?: string, body?: any, headers?: Record<string, string> }} options 请求配置
 * @returns {Promise<any>}
 */
export async function requestSupabase(config, resourcePath, options = {}) {
  const response = await fetch(createSupabaseUrl(config, resourcePath), {
    method: options.method || 'GET',
    headers: {
      ...createSupabaseHeaders(config),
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
