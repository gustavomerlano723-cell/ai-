/**
 * 文件名称：public/scripts/utils/dom.js
 * 文件作用：封装常用 DOM 文本处理与表单取值逻辑。
 * ============================================
 * 目录结构
 * ============================================
 * 1. HTML 转义与格式化
 * 2. 表单数据读取
 * ============================================
 */

/* ============================================
   1. HTML 转义与格式化
   ============================================ */

/**
 * 对 HTML 特殊字符做转义，避免界面回显时被当作标签解析。
 * @param {unknown} value 任意内容
 * @returns {string}
 */
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/gu, '&amp;')
    .replace(/</gu, '&lt;')
    .replace(/>/gu, '&gt;')
    .replace(/"/gu, '&quot;')
    .replace(/'/gu, '&#39;');
}

/**
 * 将多行文本格式化成适合 HTML 展示的内容。
 * @param {unknown} value 任意内容
 * @returns {string}
 */
export function formatTextBlock(value) {
  return escapeHtml(value).replace(/\n/gu, '<br />');
}

/**
 * 判断字符串是否为空。
 * @param {unknown} value 任意内容
 * @returns {boolean}
 */
export function isBlank(value) {
  return !String(value ?? '').trim();
}

/* ============================================
   2. 表单数据读取
   ============================================ */

/**
 * 根据当前问题类型读取表单值。
 * @param {HTMLFormElement | null} formElement 表单元素
 * @param {object} question 当前问题配置
 * @returns {string}
 */
export function readQuestionValue(formElement, question) {
  if (!formElement) {
    return '';
  }

  if (question.inputType === 'single-select') {
    const selectedInput = formElement.querySelector('[name="questionValue"]:checked');
    return selectedInput?.value?.trim() || '';
  }

  const fieldElement = formElement.querySelector('[name="questionValue"]');
  return fieldElement?.value?.trim() || '';
}
