/**
 * 文件名称：src/services/openai-service.js
 * 文件作用：DeepSeek API 调用封装。
 */

// 使用 Node.js 18+ 内置的 fetch API

/**
 * 判断是否已配置有效的 DeepSeek API。
 * @param {object} config 服务端配置
 * @returns {boolean}
 */
export function isAiConfigured(config) {
  return !!(config.deepseekApiKey && config.deepseekApiKey.trim());
}

/**
 * 调用 DeepSeek API，请求结构化输出。
 * @param {object} params 参数对象
 * @param {object} params.config 服务端配置
 * @param {string} params.systemPrompt 系统提示词
 * @param {string} params.userPrompt 用户提示词
 * @param {string} params.schemaName 输出格式名称
 * @param {object} params.schema JSON Schema 定义
 * @param {number} params.maxOutputTokens 最大输出 token 数
 * @returns {Promise<any>}
 */
export async function requestStructuredOutput({
  config,
  systemPrompt,
  userPrompt,
  schemaName,
  schema,
  maxOutputTokens = 1000
}) {
  if (!isAiConfigured(config)) {
    throw new Error('DeepSeek API 未配置，请检查环境变量。');
  }

  const apiKey = config.deepseekApiKey;
  const model = config.deepseekModel || 'deepseek-chat';
  
  // 构建 JSON 格式的输出要求
  const jsonSchemaStr = JSON.stringify(schema, null, 2);
  
  const messages = [
    {
      role: 'system',
      content: systemPrompt + '\n\n请严格按照以下 JSON 格式输出结果，不要添加任何额外内容：\n' + jsonSchemaStr
    },
    {
      role: 'user',
      content: userPrompt + '\n\n请直接输出 JSON 格式的结果，不需要其他解释文字。'
    }
  ];

  const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxOutputTokens,
      temperature: 0.7
    })
  });

  const responseJson = await response.json();

  if (!response.ok) {
    const errorMessage = responseJson.error?.message || 'DeepSeek API 调用失败';
    throw new Error(errorMessage);
  }

  const content = responseJson.choices?.[0]?.message?.content;
  
  if (!content) {
    throw new Error('API 返回内容为空');
  }

  // 尝试解析 JSON
  try {
    return JSON.parse(content);
  } catch {
    // 如果解析失败，尝试提取 JSON 部分
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch {
        throw new Error('无法解析 API 返回的 JSON');
      }
    }
    throw new Error('无法解析 API 返回的 JSON');
  }
}