/**
 * 文件名称：src/config/env.js
 * 文件作用：集中处理环境变量读取与默认值兜底。
 */

import fs from 'node:fs';
import path from 'node:path';

// 允许的选项值在这里统一定义，避免非法入参直接进入业务逻辑。
const SUPPORTED_MODELS = {
  default: 'deepseek-chat'
};

/**
 * 手动加载 .env 文件。
 * 这里不依赖第三方库，避免引入额外安装成本。
 */
export function loadEnvConfig() {
  const envFilePath = path.resolve(process.cwd(), '.env');

  if (!fs.existsSync(envFilePath)) {
    return;
  }

  const rawEnvText = fs.readFileSync(envFilePath, 'utf-8');
  const envLines = rawEnvText.split(/\r?\n/u);

  for (const line of envLines) {
    const trimmedLine = line.trim();

    if (!trimmedLine || trimmedLine.startsWith('#')) {
      continue;
    }

    const separatorIndex = trimmedLine.indexOf('=');

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmedLine.slice(0, separatorIndex).trim();
    const rawValue = trimmedLine.slice(separatorIndex + 1).trim();
    const normalizedValue = rawValue.replace(/^['"]|['"]$/gu, '');

    if (key && !(key in process.env)) {
      process.env[key] = normalizedValue;
    }
  }
}

/**
 * 读取服务端配置。
 * @returns {object}
 */
export function getServerConfig() {
  const port = Number.parseInt(process.env.PORT || '3000', 10);
  const supabaseUrl = process.env.SUPABASE_URL || '';
  const supabasePublishableKey = process.env.SUPABASE_PUBLISHABLE_KEY || '';

  return {
    port: Number.isNaN(port) ? 3000 : port,
    publicDir: path.resolve(process.cwd(), 'public'),
    deepseekApiKey: process.env.DEEPSEEK_API_KEY || '',
    deepseekModel: process.env.DEEPSEEK_MODEL || SUPPORTED_MODELS.default,
    enableLocalFallback: process.env.ENABLE_LOCAL_FALLBACK !== 'false',
    supabaseUrl,
    supabasePublishableKey,
    supabaseEnabled: Boolean(supabaseUrl && supabasePublishableKey)
  };
}
