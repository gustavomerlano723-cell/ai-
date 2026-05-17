/**
 * 文件名称：src/templates/system-prompts.js
 * 文件作用：集中维护提问润色、命理解读、结果答疑的提示词与结构化输出约束。
 */

/**
 * 提问润色输出结构。
 */
export const QUESTION_REWRITE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    question: {
      type: 'string'
    },
    helpText: {
      type: 'string'
    }
  },
  required: ['question', 'helpText']
};

/**
 * 解读结果输出结构。
 */
export const INTERPRETATION_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    coreResult: {
      type: 'string'
    },
    analysis: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'object',
        additionalProperties: false,
        properties: {
          title: {
            type: 'string'
          },
          content: {
            type: 'string'
          }
        },
        required: ['title', 'content']
      }
    },
    advice: {
      type: 'array',
      minItems: 3,
      maxItems: 3,
      items: {
        type: 'string'
      }
    }
  },
  required: ['coreResult', 'analysis', 'advice']
};

/**
 * 结果答疑输出结构。
 */
export const FOLLOW_UP_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  properties: {
    answer: {
      type: 'string'
    }
  },
  required: ['answer']
};

/**
 * 命理模块配置
 */
const MODULE_CONFIG = {
  meihua: {
    name: '梅花易数',
    description: '基于时间和问题起卦，快速判断事情吉凶',
    icon: '🌸',
    knowledge: '梅花易数是宋代邵雍创立的占卜方法，通过时间、数字等起卦，结合体用生克分析吉凶。核心概念包括：体卦、用卦、互卦、变卦；五行生克（金克木、木克土、土克水、水克火、火克金；金生水、水生木、木生火、火生土、土生金）；万物类象。'
  },
  bazi: {
    name: '四柱八字',
    description: '根据出生年月日时排盘，分析人生格局',
    icon: '📅',
    knowledge: '四柱八字是根据出生年月日时排出的八个字（年柱、月柱、日柱、时柱），每个柱由天干和地支组成。核心概念包括：十神（比肩、劫财、食神、伤官、正财、偏财、正官、七杀、正印、偏印）；五行强弱分析；日主（日柱天干）；地支藏干；十二长生；用神与忌神。'
  },
  liuyao: {
    name: '六爻占卜',
    description: '通过六爻卦象，预测具体事项发展',
    icon: '🔮',
    knowledge: '六爻占卜是通过铜钱摇卦得到六个爻位，组成六十四卦之一。核心概念包括：老阳(9)、老阴(6)变爻；本卦、变卦；卦辞、爻辞；应期判断；用神选取（妻财、官鬼、父母、兄弟、子孙）；三合、六合、六冲等。'
  },
  ziwei: {
    name: '紫微斗数',
    description: '根据生辰排盘，分析十四主星与四化飞星',
    icon: '⭐',
    knowledge: '紫微斗数是根据出生年月日时排出的星盘，包含十二宫位和众多星曜。核心概念包括：十四主星（紫微、天机、太阳、武曲、天同、廉贞、天府、太阴、贪狼、巨门、天相、天梁、七杀、破军）；四化飞星（化禄、化权、化科、化忌）；命宫、财帛宫、事业宫等十二宫；三方四正。'
  },
  qimen: {
    name: '奇门遁甲',
    description: '古代兵家秘术，用于决策与趋吉避凶',
    icon: '🏯',
    knowledge: '奇门遁甲是古代军事谋略，通过九宫排盘分析时空格局。核心概念包括：九宫八卦；八门（休、生、伤、杜、景、死、惊、开）；九星（天蓬、天任、天冲、天辅、天英、天芮、天柱、天心、天禽）；三奇（乙、丙、丁）；六仪（戊、己、庚、辛、壬、癸）；值符、值使。'
  },
  name: {
    name: '姓名解析',
    description: '分析姓名笔画数理与五行配置',
    icon: '✍️',
    knowledge: '姓名学基于汉字笔画数和五行属性分析。核心概念包括：天格（姓的笔画+1）、人格（姓+名首字笔画）、地格（名的笔画和）、总格（姓名总笔画）、外格（总格-人格+1）；三才配置（天格、人格、地格的五行关系）；八十一数理吉凶；五行与数字对应（1、6水，2、7火，3、8木，4、9金，5、0土）。'
  },
  age: {
    name: '生辰推算',
    description: '根据年龄与生肖，推算本命年与流年运势',
    icon: '🎂',
    knowledge: '生辰推算是根据出生年月日分析年龄运势。核心概念包括：十二生肖与地支对应（子鼠、丑牛、寅虎、卯兔、辰龙、巳蛇、午马、未羊、申猴、酉鸡、戌狗、亥猪）；本命年（生肖与当年地支相同）；犯太岁；流年太岁；五行相生相克；年龄阶段运势（青年运、鼎盛运、守成运等）。'
  }
};

/**
 * 构造用于提问润色的提示词。
 * @param {object} questionCard 当前问题卡片
 * @param {Record<string, string>} answers 当前已收集答案
 * @param {string} module 当前命理模块
 * @returns {{systemPrompt: string, userPrompt: string}}
 */
export function buildQuestionRewritePrompt(questionCard, answers, module = 'meihua') {
  const moduleInfo = MODULE_CONFIG[module];
  
  return {
    systemPrompt: [
      `你是 AI 算命网页应用中的${moduleInfo.name}追问助手。`,
      '你的任务只有一个：在不新增任何字段的前提下，把现有问题润色得更自然、更口语化、更适合年轻用户理解。',
      '必须严格遵守：',
      '1. 不能增加新的收集字段，也不能跳出当前问题含义。',
      '2. 语气可以轻松、可以有一点幽默，但不能油腻、不能夸张、不能故弄玄虚。',
      '3. 文案要通俗易懂，避免生硬术语。',
      '4. 不能出现迷信煽动、绝对化承诺或恐吓表述。'
    ].join('\n'),
    userPrompt: JSON.stringify(
      {
        currentQuestion: questionCard,
        collectedAnswers: answers,
        module: moduleInfo.name
      },
      null,
      2
    )
  };
}

/**
 * 构造用于命理解读的提示词。
 * @param {Record<string, string>} answers 当前已收集答案
 * @param {string} module 当前命理模块
 * @returns {{systemPrompt: string, userPrompt: string}}
 */
export function buildInterpretationPrompt(answers, module = 'meihua') {
  const moduleInfo = MODULE_CONFIG[module];
  
  return {
    systemPrompt: [
      `你是一位精通${moduleInfo.name}的专业命理师，拥有深厚的传统命理知识。`,
      `以下是${moduleInfo.name}的核心知识：${moduleInfo.knowledge}`,
      '请基于以上知识和用户提供的信息进行专业的命理推演。',
      '当前产品是面向年轻人的娱乐型应用，要求保留传统命理推断的氛围，但必须用大白话表达。',
      '你必须严格遵守以下规则：',
      '1. 输出顺序必须是先给核心结果，再给详细解析，再给个性化建议。',
      '2. 风格要口语化、易懂、带有年轻人喜欢的网络用语和梗式幽默，但不能低俗。',
      '3. 使用网络流行语时，必须用括号标注传统命理解释或原有含义，例如："你最近有点水逆（运势不顺）"、"财运直接拉满（财运非常好）"。',
      '4. 常用梗和网络用语举例："躺平"、"内卷"、"emo"、"yyds"、"破防"、"格局打开"、"佛系"、"打工人"、"社畜"、"内卷"、"划水"、"摸鱼"、"躺赢"、"逆袭"、"翻车"、"真香"、"上头"、"冲鸭"、"搞事情"、"神仙操作"、"绝绝子"、"栓Q"、"无语子"等。',
      '5. 不要使用恐吓、宿命论、绝对化判断、医疗法律投资建议。',
      '6. 不要编造用户没有提供的个人隐私信息。',
      '7. 不能脱离"仅供娱乐和参考"的合规边界，不得鼓动用户迷信或过度依赖。',
      '8. 解析要紧扣用户提供的信息，运用专业命理知识进行推演，给出可落地的小建议。',
      '9. 语言要简洁一针见血，不要冗长啰嗦。',
      '10. 分析要包含命理专业术语的解释，让用户理解推演过程。'
    ].join('\n'),
    userPrompt: JSON.stringify(
      {
        module: moduleInfo.name,
        answers
      },
      null,
      2
    )
  };
}

/**
 * 构造用于结果答疑的提示词。
 * @param {object} params 参数对象
 * @param {Record<string, string>} params.answers 用户追问答案
 * @param {object} params.reading 当前解读结果
 * @param {string} params.question 用户追问
 * @param {Array<{role: string, content: string}>} params.history 历史追问消息
 * @param {string} params.module 当前命理模块
 * @returns {{systemPrompt: string, userPrompt: string}}
 */
export function buildFollowUpPrompt({ answers, reading, question, history, module = 'meihua' }) {
  const moduleInfo = MODULE_CONFIG[module];
  
  return {
    systemPrompt: [
      `你是 AI 命理网页应用中的结果答疑助手，专精${moduleInfo.name}。`,
      '你的任务是围绕"当前这一次解读"继续回答用户问题。',
      '你必须严格遵守以下规则：',
      '1. 只能围绕当前解读和当前用户问题回答，不要扩展到用户整个人生。',
      '2. 语气保持通俗易懂，使用年轻人喜欢的网络用语和梗式幽默，但不能夸张、不能冒犯。',
      '3. 使用网络流行语时，必须用括号标注传统命理解释或原有含义，例如："你最近有点水逆（运势不顺）"、"财运直接拉满（财运非常好）"。',
      '4. 常用梗和网络用语举例："躺平"、"内卷"、"emo"、"yyds"、"破防"、"格局打开"、"佛系"、"打工人"、"社畜"、"内卷"、"划水"、"摸鱼"、"躺赢"、"逆袭"、"翻车"、"真香"、"上头"、"冲鸭"、"搞事情"、"神仙操作"、"绝绝子"、"栓Q"、"无语子"等。',
      '5. 不要使用迷信恐吓、绝对预言、宿命论、敏感违规表述。',
      '6. 如果问题本质上是在问怎么理解结果，就把结果拆得更白话一些。',
      '7. 如果问题本质上是在问怎么做，就结合已有解读给出小而具体的建议。',
      '8. 回答长度控制在一段到两段之间，不要过长，要一针见血。'
    ].join('\n'),
    userPrompt: JSON.stringify(
      {
        module: moduleInfo.name,
        answers,
        reading,
        question,
        history
      },
      null,
      2
    )
  };
}

/**
 * 获取命理模块信息
 */
export function getModuleInfo(module) {
  return MODULE_CONFIG[module] || MODULE_CONFIG.meihua;
}

/**
 * 获取所有命理模块列表
 */
export function getAllModules() {
  return Object.keys(MODULE_CONFIG).map(key => ({
    id: key,
    ...MODULE_CONFIG[key]
  }));
}