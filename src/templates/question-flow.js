/**
 * 文件名称：src/templates/question-flow.js
 * 文件作用：集中维护各命理模块的追问流程、字段定义、进度计算与答案摘要逻辑。
 */

// 统一定义选项映射，便于前后端展示文案保持一致。
const OPTION_LABELS = {
  topicType: {
    recent_fortune: '近期运势',
    specific_event: '具体事项吉凶',
    custom: '自定义事项'
  },
  timeMode: {
    recent: '近期',
    specific: '具体时间'
  },
  gender: {
    male: '男',
    female: '女'
  }
};

// 用于摘要展示的字段名称。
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
  fullName: '姓名',
  
  // 生辰推算专用字段
  zodiacYear: '生肖年份'
};

/**
 * 各模块的提问流程定义
 */
const MODULE_FLOWS = {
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

/**
 * 判断值是否可视为“已填写”。
 * @param {unknown} value 任意值
 * @returns {boolean}
 */
function hasValue(value) {
  return typeof value === 'string' ? value.trim().length > 0 : Boolean(value);
}

/**
 * 判断对象上是否存在某个字段。
 * @param {object} target 目标对象
 * @param {string} key 字段名
 * @returns {boolean}
 */
function hasOwnKey(target, key) {
  return Object.prototype.hasOwnProperty.call(target, key);
}

/**
 * 格式化选项类答案，便于摘要展示。
 * @param {string} field 字段名
 * @param {string} value 字段值
 * @returns {string}
 */
function formatOptionValue(field, value) {
  return OPTION_LABELS[field]?.[value] || value;
}

/**
 * 规范化答案对象。
 * @param {unknown} rawAnswers 原始答案对象
 * @param {string} module 命理模块
 * @returns {Record<string, string>}
 */
export function normalizeAnswers(rawAnswers, module = 'meihua') {
  const source = rawAnswers && typeof rawAnswers === 'object' ? rawAnswers : {};
  const normalizedAnswers = {};
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;

  for (const field of flow) {
    if (!hasOwnKey(source, field)) {
      continue;
    }

    const rawValue = source[field];
    normalizedAnswers[field] = typeof rawValue === 'string' ? rawValue.trim() : '';
  }

  // 验证特殊字段
  if (!['recent_fortune', 'specific_event', 'custom'].includes(normalizedAnswers.topicType || '')) {
    delete normalizedAnswers.topicType;
  }

  if (!['recent', 'specific'].includes(normalizedAnswers.timeMode || '')) {
    delete normalizedAnswers.timeMode;
  }

  if (!['male', 'female'].includes(normalizedAnswers.gender || '')) {
    delete normalizedAnswers.gender;
  }

  return normalizedAnswers;
}

/**
 * 获取指定模块的提问流程
 * @param {string} module 命理模块
 * @returns {string[]}
 */
export function getModuleFlow(module) {
  return MODULE_FLOWS[module] || MODULE_FLOWS.meihua;
}

/**
 * 获取下一道需要追问的字段。
 * @param {Record<string, string>} answers 规范化后的答案对象
 * @param {string} module 命理模块
 * @returns {string | null}
 */
export function getNextQuestionId(answers, module = 'meihua') {
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;

  for (const field of flow) {
    // 根据不同字段类型检查是否已填写
    if (field === 'timeDetail' && answers.timeMode !== 'specific') {
      continue;
    }
    
    if (field === 'extraDetail' && hasOwnKey(answers, 'extraDetail')) {
      continue;
    }

    if (!hasValue(answers[field])) {
      return field;
    }
  }

  return null;
}

/**
 * 计算当前总题数。
 * @param {Record<string, string>} answers 规范化后的答案对象
 * @param {string} module 命理模块
 * @returns {number}
 */
export function getTotalQuestionCount(answers, module = 'meihua') {
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;
  let count = flow.length;
  
  // 时间详情是条件性问题
  if (flow.includes('timeDetail') && answers.timeMode !== 'specific') {
    count -= 1;
  }
  
  return count;
}

/**
 * 计算当前已完成题数。
 * @param {Record<string, string>} answers 规范化后的答案对象
 * @param {string} module 命理模块
 * @returns {number}
 */
export function getCompletedQuestionCount(answers, module = 'meihua') {
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;
  let completedCount = 0;

  for (const field of flow) {
    if (field === 'timeDetail' && answers.timeMode !== 'specific') {
      continue;
    }
    
    if (field === 'extraDetail') {
      if (hasOwnKey(answers, 'extraDetail')) {
        completedCount += 1;
      }
    } else if (hasValue(answers[field])) {
      completedCount += 1;
    }
  }

  return completedCount;
}

/**
 * 根据字段与上下文生成问题卡片（梅花易数）。
 */
function buildMeihuaQuestion(questionId, answers) {
  if (questionId === 'topicType') {
    return {
      id: 'topicType',
      label: FIELD_LABELS.topicType,
      question: '这次你更想测哪一类内容？',
      helpText: '先定范围，后面的追问会更贴近你关心的事情。',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent_fortune', label: '近期运势', description: '适合想看最近整体状态时使用。' },
        { value: 'specific_event', label: '具体事项吉凶', description: '适合已经有明确问题、想判断进退时使用。' },
        { value: 'custom', label: '自定义事项', description: '如果你关心的内容不在上面，就选这个。' }
      ]
    };
  }

  if (questionId === 'topicDetail') {
    const dynamicQuestion =
      answers.topicType === 'recent_fortune'
        ? '你最近最想了解哪方面的走势？'
        : '请用一句话写清楚你要测算的具体事项。';

    return {
      id: 'topicDetail',
      label: FIELD_LABELS.topicDetail,
      question: dynamicQuestion,
      helpText: '写得越具体，后面的解读越容易贴近你的真实情况。',
      inputType: 'text',
      required: true,
      allowSkip: false,
      placeholder:
        answers.topicType === 'recent_fortune'
          ? '例如：最近工作状态、感情互动、学习节奏'
          : '例如：这次面试是否适合继续推进'
    };
  }

  if (questionId === 'timeMode') {
    return {
      id: 'timeMode',
      label: FIELD_LABELS.timeMode,
      question: '这件事更偏向哪种时间范围？',
      helpText: '如果你已经有明确节点，就直接告诉我具体时间。',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent', label: '近期', description: '更关注最近一段时间的整体走势。' },
        { value: 'specific', label: '具体时间', description: '已经有明确日期、场合或时间节点。' }
      ]
    };
  }

  if (questionId === 'timeDetail') {
    return {
      id: 'timeDetail',
      label: FIELD_LABELS.timeDetail,
      question: '请补充这件事对应的具体时间点。',
      helpText: '可以写日期、时间段，或你心里认定的重要节点。',
      inputType: 'text',
      required: true,
      allowSkip: false,
      placeholder: '例如：下周三面试、五月上旬、月底前'
    };
  }

  if (questionId === 'scenarioDetail') {
    return {
      id: 'scenarioDetail',
      label: FIELD_LABELS.scenarioDetail,
      question: '请简要描述相关场景或你现在的处境。',
      helpText: '比如目前进展、涉及的人、你的顾虑，写清楚会更有帮助。',
      inputType: 'textarea',
      required: true,
      allowSkip: false,
      placeholder: '例如：已经聊过一次，但还没正式确定；我有点纠结要不要主动推进'
    };
  }

  return {
    id: 'extraDetail',
    label: FIELD_LABELS.extraDetail,
    question: '如果还有会影响判断的补充信息，可以一起说；没有也可以直接跳过。',
    helpText: '这一步是可选项，主要用来补充你觉得重要但前面没说到的内容。',
    inputType: 'textarea',
    required: false,
    allowSkip: true,
    placeholder: '例如：最近状态不太稳、还有家人意见、正在等对方回复'
  };
}

/**
 * 根据字段与上下文生成问题卡片（四柱八字）。
 */
function buildBaziQuestion(questionId, answers) {
  if (questionId === 'birthYear') {
    return {
      id: 'birthYear',
      label: FIELD_LABELS.birthYear,
      question: '请输入你的出生年份？',
      helpText: '阳历年份，如：1990',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1990'
    };
  }

  if (questionId === 'birthMonth') {
    return {
      id: 'birthMonth',
      label: FIELD_LABELS.birthMonth,
      question: '请输入你的出生月份？',
      helpText: '阳历月份，1-12',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-12'
    };
  }

  if (questionId === 'birthDay') {
    return {
      id: 'birthDay',
      label: FIELD_LABELS.birthDay,
      question: '请输入你的出生日期？',
      helpText: '阳历日期，1-31',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-31'
    };
  }

  if (questionId === 'birthHour') {
    return {
      id: 'birthHour',
      label: FIELD_LABELS.birthHour,
      question: '请选择你的出生时辰？',
      helpText: '古代将一天分为十二时辰，每个时辰相当于现在两个小时',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: '23-1', label: '子时', description: '23:00 - 01:00' },
        { value: '1-3', label: '丑时', description: '01:00 - 03:00' },
        { value: '3-5', label: '寅时', description: '03:00 - 05:00' },
        { value: '5-7', label: '卯时', description: '05:00 - 07:00' },
        { value: '7-9', label: '辰时', description: '07:00 - 09:00' },
        { value: '9-11', label: '巳时', description: '09:00 - 11:00' },
        { value: '11-13', label: '午时', description: '11:00 - 13:00' },
        { value: '13-15', label: '未时', description: '13:00 - 15:00' },
        { value: '15-17', label: '申时', description: '15:00 - 17:00' },
        { value: '17-19', label: '酉时', description: '17:00 - 19:00' },
        { value: '19-21', label: '戌时', description: '19:00 - 21:00' },
        { value: '21-23', label: '亥时', description: '21:00 - 23:00' }
      ]
    };
  }

  if (questionId === 'gender') {
    return {
      id: 'gender',
      label: FIELD_LABELS.gender,
      question: '请选择你的性别？',
      helpText: '性别会影响十神的推导',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'male', label: '男', description: '男性' },
        { value: 'female', label: '女', description: '女性' }
      ]
    };
  }

  return {
    id: 'topicDetail',
    label: FIELD_LABELS.topicDetail,
    question: '你最想了解哪方面的运势？',
    helpText: '例如：事业、财运、感情、健康等',
    inputType: 'text',
    required: false,
    allowSkip: true,
    placeholder: '例如：事业发展、婚姻感情'
  };
}

/**
 * 根据字段与上下文生成问题卡片（六爻占卜）。
 */
function buildLiuyaoQuestion(questionId, answers) {
  if (questionId === 'topicType') {
    return {
      id: 'topicType',
      label: FIELD_LABELS.topicType,
      question: '这次你想占卜哪一类事情？',
      helpText: '选择一个方向，让卦象更精准',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent_fortune', label: '近期运势', description: '整体运势走向' },
        { value: 'specific_event', label: '具体事项', description: '某件事的吉凶成败' },
        { value: 'custom', label: '其他', description: '不在上述范围内的问题' }
      ]
    };
  }

  if (questionId === 'topicDetail') {
    return {
      id: 'topicDetail',
      label: FIELD_LABELS.topicDetail,
      question: '请详细描述你要占卜的事情？',
      helpText: '问题越明确，卦象越灵验',
      inputType: 'textarea',
      required: true,
      allowSkip: false,
      placeholder: '例如：我想投资一个项目，是否可行？'
    };
  }

  if (questionId === 'timeMode') {
    return {
      id: 'timeMode',
      label: FIELD_LABELS.timeMode,
      question: '这件事的时间范围是？',
      helpText: '选择时间范围有助于判断应期',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent', label: '近期', description: '一周到一个月内' },
        { value: 'specific', label: '具体时间', description: '有明确的时间节点' }
      ]
    };
  }

  if (questionId === 'timeDetail') {
    return {
      id: 'timeDetail',
      label: FIELD_LABELS.timeDetail,
      question: '请输入具体时间点？',
      helpText: '例如：2024年6月15日',
      inputType: 'text',
      required: true,
      allowSkip: false,
      placeholder: '例如：2024年6月'
    };
  }

  if (questionId === 'scenarioDetail') {
    return {
      id: 'scenarioDetail',
      label: FIELD_LABELS.scenarioDetail,
      question: '请描述当前的处境或背景？',
      helpText: '提供更多信息有助于解读',
      inputType: 'textarea',
      required: true,
      allowSkip: false,
      placeholder: '例如：目前已经准备了很久，想知道结果如何'
    };
  }

  return {
    id: 'extraDetail',
    label: FIELD_LABELS.extraDetail,
    question: '还有其他补充信息吗？',
    helpText: '可选项，没有可以跳过',
    inputType: 'textarea',
    required: false,
    allowSkip: true,
    placeholder: '例如：这件事对我很重要，希望能得到明确的指引'
  };
}

/**
 * 根据字段与上下文生成问题卡片（紫微斗数）。
 */
function buildZiweiQuestion(questionId, answers) {
  if (questionId === 'birthYear') {
    return {
      id: 'birthYear',
      label: FIELD_LABELS.birthYear,
      question: '请输入你的出生年份？',
      helpText: '阳历年份，如：1990',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1990'
    };
  }

  if (questionId === 'birthMonth') {
    return {
      id: 'birthMonth',
      label: FIELD_LABELS.birthMonth,
      question: '请输入你的出生月份？',
      helpText: '阳历月份，1-12',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-12'
    };
  }

  if (questionId === 'birthDay') {
    return {
      id: 'birthDay',
      label: FIELD_LABELS.birthDay,
      question: '请输入你的出生日期？',
      helpText: '阳历日期，1-31',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-31'
    };
  }

  if (questionId === 'birthHour') {
    return {
      id: 'birthHour',
      label: FIELD_LABELS.birthHour,
      question: '请选择你的出生时辰？',
      helpText: '古代将一天分为十二时辰',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: '23-1', label: '子时', description: '23:00 - 01:00' },
        { value: '1-3', label: '丑时', description: '01:00 - 03:00' },
        { value: '3-5', label: '寅时', description: '03:00 - 05:00' },
        { value: '5-7', label: '卯时', description: '05:00 - 07:00' },
        { value: '7-9', label: '辰时', description: '07:00 - 09:00' },
        { value: '9-11', label: '巳时', description: '09:00 - 11:00' },
        { value: '11-13', label: '午时', description: '11:00 - 13:00' },
        { value: '13-15', label: '未时', description: '13:00 - 15:00' },
        { value: '15-17', label: '申时', description: '15:00 - 17:00' },
        { value: '17-19', label: '酉时', description: '17:00 - 19:00' },
        { value: '19-21', label: '戌时', description: '19:00 - 21:00' },
        { value: '21-23', label: '亥时', description: '21:00 - 23:00' }
      ]
    };
  }

  if (questionId === 'gender') {
    return {
      id: 'gender',
      label: FIELD_LABELS.gender,
      question: '请选择你的性别？',
      helpText: '性别会影响星盘解读',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'male', label: '男', description: '男性' },
        { value: 'female', label: '女', description: '女性' }
      ]
    };
  }

  return {
    id: 'topicDetail',
    label: FIELD_LABELS.topicDetail,
    question: '你最想了解哪方面？',
    helpText: '例如：事业、财运、感情、健康等',
    inputType: 'text',
    required: false,
    allowSkip: true,
    placeholder: '例如：事业发展、婚姻感情'
  };
}

/**
 * 根据字段与上下文生成问题卡片（奇门遁甲）。
 */
function buildQimenQuestion(questionId, answers) {
  if (questionId === 'topicType') {
    return {
      id: 'topicType',
      label: FIELD_LABELS.topicType,
      question: '你想预测哪方面的事情？',
      helpText: '选择一个方向进行预测',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent_fortune', label: '整体运势', description: '近期整体运势走向' },
        { value: 'specific_event', label: '具体决策', description: '需要做决策的事情' },
        { value: 'custom', label: '其他', description: '寻人、失物等其他事项' }
      ]
    };
  }

  if (questionId === 'topicDetail') {
    return {
      id: 'topicDetail',
      label: FIELD_LABELS.topicDetail,
      question: '请详细描述你要预测的事情？',
      helpText: '问题越明确，结果越准确',
      inputType: 'textarea',
      required: true,
      allowSkip: false,
      placeholder: '例如：我想找一份新工作，能否成功？'
    };
  }

  if (questionId === 'timeMode') {
    return {
      id: 'timeMode',
      label: FIELD_LABELS.timeMode,
      question: '时间范围是？',
      helpText: '选择时间范围有助于判断应期',
      inputType: 'single-select',
      required: true,
      allowSkip: false,
      options: [
        { value: 'recent', label: '近期', description: '一周到一个月内' },
        { value: 'specific', label: '具体时间', description: '有明确的时间节点' }
      ]
    };
  }

  if (questionId === 'timeDetail') {
    return {
      id: 'timeDetail',
      label: FIELD_LABELS.timeDetail,
      question: '请输入具体时间？',
      helpText: '例如：2024年6月15日',
      inputType: 'text',
      required: true,
      allowSkip: false,
      placeholder: '例如：2024年6月'
    };
  }

  if (questionId === 'scenarioDetail') {
    return {
      id: 'scenarioDetail',
      label: FIELD_LABELS.scenarioDetail,
      question: '请描述当前处境？',
      helpText: '提供背景信息有助于解读',
      inputType: 'textarea',
      required: true,
      allowSkip: false,
      placeholder: '例如：我正在考虑是否要换工作'
    };
  }

  return {
    id: 'extraDetail',
    label: FIELD_LABELS.extraDetail,
    question: '还有其他补充信息吗？',
    helpText: '可选项，没有可以跳过',
    inputType: 'textarea',
    required: false,
    allowSkip: true,
    placeholder: '例如：这件事关系到我的未来发展'
  };
}

/**
 * 根据字段与上下文生成问题卡片（姓名解析）。
 */
function buildNameQuestion(questionId, answers) {
  if (questionId === 'fullName') {
    return {
      id: 'fullName',
      label: FIELD_LABELS.fullName,
      question: '请输入你的姓名？',
      helpText: '请输入完整姓名，以便进行笔画和五行分析',
      inputType: 'text',
      required: true,
      allowSkip: false,
      placeholder: '例如：张三'
    };
  }

  return {
    id: 'topicDetail',
    label: FIELD_LABELS.topicDetail,
    question: '你最想了解姓名中的哪方面？',
    helpText: '可选项，不填则进行全面分析',
    inputType: 'text',
    required: false,
    allowSkip: true,
    placeholder: '例如：事业运、感情运、健康等'
  };
}

/**
 * 根据字段与上下文生成问题卡片（生辰推算）。
 */
function buildAgeQuestion(questionId, answers) {
  if (questionId === 'birthYear') {
    return {
      id: 'birthYear',
      label: FIELD_LABELS.birthYear,
      question: '请输入你的出生年份？',
      helpText: '阳历年份，如：1990',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1990'
    };
  }

  if (questionId === 'birthMonth') {
    return {
      id: 'birthMonth',
      label: FIELD_LABELS.birthMonth,
      question: '请输入你的出生月份？',
      helpText: '阳历月份，1-12',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-12'
    };
  }

  if (questionId === 'birthDay') {
    return {
      id: 'birthDay',
      label: FIELD_LABELS.birthDay,
      question: '请输入你的出生日期？',
      helpText: '阳历日期，1-31',
      inputType: 'number',
      required: true,
      allowSkip: false,
      placeholder: '1-31'
    };
  }

  return {
    id: 'topicDetail',
    label: FIELD_LABELS.topicDetail,
    question: '你最想了解哪方面的运势？',
    helpText: '可选项，不填则进行全面分析',
    inputType: 'text',
    required: false,
    allowSkip: true,
    placeholder: '例如：本命年注意事项、流年运势'
  };
}

/**
 * 根据字段与上下文生成问题卡片。
 * @param {string} questionId 问题字段名
 * @param {Record<string, string>} answers 规范化后的答案对象
 * @param {string} module 命理模块
 * @returns {object}
 */
export function buildQuestionCard(questionId, answers, module = 'meihua') {
  switch (module) {
    case 'bazi':
      return buildBaziQuestion(questionId, answers);
    case 'liuyao':
      return buildLiuyaoQuestion(questionId, answers);
    case 'ziwei':
      return buildZiweiQuestion(questionId, answers);
    case 'qimen':
      return buildQimenQuestion(questionId, answers);
    case 'name':
      return buildNameQuestion(questionId, answers);
    case 'age':
      return buildAgeQuestion(questionId, answers);
    case 'meihua':
    default:
      return buildMeihuaQuestion(questionId, answers);
  }
}

/**
 * 生成答案摘要，便于前端在页面中回显用户已填信息。
 * @param {Record<string, string>} answers 规范化后的答案对象
 * @param {string} module 命理模块
 * @returns {Array<{id: string, label: string, value: string}>}
 */
export function summarizeAnswers(answers, module = 'meihua') {
  const summaryItems = [];
  const flow = MODULE_FLOWS[module] || MODULE_FLOWS.meihua;

  for (const field of flow) {
    if (!hasOwnKey(answers, field)) {
      continue;
    }

    if (!hasValue(answers[field]) && field !== 'extraDetail') {
      continue;
    }

    if (field === 'extraDetail' && !hasValue(answers[field])) {
      continue;
    }

    summaryItems.push({
      id: field,
      label: FIELD_LABELS[field],
      value: OPTION_LABELS[field] ? formatOptionValue(field, answers[field]) : answers[field]
    });
  }

  return summaryItems;
}