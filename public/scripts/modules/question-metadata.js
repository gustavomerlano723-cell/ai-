/**
 * 文件名称：public/scripts/modules/question-metadata.js
 * 文件作用：前端侧维护追问字段顺序与摘要展示映射。
 * ============================================
 * 目录结构
 * ============================================
 * 1. 流程顺序定义
 * 2. 字段标签与选项映射
 * 3. 答案摘要生成
 * ============================================
 */

/* ============================================
   1. 流程顺序定义
   ============================================ */

// 梅花易数默认流程（用于兼容旧代码）
export const FLOW_ORDER = [
  'topicType',
  'topicDetail',
  'timeMode',
  'timeDetail',
  'scenarioDetail',
  'extraDetail'
];

// 各模块的提问流程定义
export const MODULE_FLOWS = {
  meihua: [
    'topicType',
    'topicDetail',
    'timeMode',
    'timeDetail',
    'scenarioDetail',
    'extraDetail'
  ],
  bazi: [
    'birthYear',
    'birthMonth',
    'birthDay',
    'birthHour',
    'gender',
    'topicDetail'
  ],
  liuyao: [
    'topicType',
    'topicDetail',
    'timeMode',
    'timeDetail',
    'scenarioDetail',
    'extraDetail'
  ],
  ziwei: [
    'birthYear',
    'birthMonth',
    'birthDay',
    'birthHour',
    'gender',
    'topicDetail'
  ],
  qimen: [
    'topicType',
    'topicDetail',
    'timeMode',
    'timeDetail',
    'scenarioDetail',
    'extraDetail'
  ],
  name: [
    'fullName',
    'topicDetail'
  ],
  age: [
    'birthYear',
    'birthMonth',
    'birthDay',
    'topicDetail'
  ]
};

/* ============================================
   2. 字段标签与选项映射
   ============================================ */

// 用于摘要展示的字段名称
const FIELD_LABELS = {
  // 通用字段
  topicType: '测算方向',
  topicDetail: '测算事项',
  timeMode: '时间范围',
  timeDetail: '具体时间',
  scenarioDetail: '相关场景',
  extraDetail: '补充信息',

  // 四柱八字/紫微斗数专用字段
  birthYear: '出生年份',
  birthMonth: '出生月份',
  birthDay: '出生日期',
  birthHour: '出生时辰',
  gender: '性别',

  // 姓名解析专用字段
  fullName: '姓名'
};

// 选项值的展示标签映射
const OPTION_LABELS = {
  topicType: {
    recent_fortune: '近期运势',
    specific_event: '具体事项吉凶',
    custom: '自定义事项'
  },
  timeMode: {
    recent: '近期',
    specific: '具体时间'
  }
};

/* ============================================
   3. 答案摘要生成
   ============================================ */

/**
 * 判断对象上是否拥有某个字段。
 * @param {object} target 目标对象
 * @param {string} key 字段名称
 * @returns {boolean}
 */
function hasOwnKey(target, key) {
  return Object.prototype.hasOwnProperty.call(target, key);
}

/**
 * 将答案格式化为适合界面展示的文本。
 * @param {string} field 字段名
 * @param {string} value 字段值
 * @returns {string}
 */
export function formatAnswerValue(field, value) {
  return OPTION_LABELS[field]?.[value] || value;
}

/**
 * 生成答案摘要。
 * @param {Record<string, string>} answers 当前答案对象
 * @param {string} module 当前模块
 * @returns {Array<{id: string, label: string, value: string}>}
 */
export function summarizeAnswersForDisplay(answers, module = 'meihua') {
  const summaryItems = [];
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;

  for (const field of flow) {
    if (!hasOwnKey(answers, field)) {
      continue;
    }

    const value = answers[field];

    if (!value && field !== 'extraDetail') {
      continue;
    }

    if (field === 'extraDetail' && !value) {
      continue;
    }

    summaryItems.push({
      id: field,
      label: FIELD_LABELS[field],
      value: formatAnswerValue(field, value)
    });
  }

  return summaryItems;
}