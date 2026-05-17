/**
 * 文件名称：src/services/local-fortune-service.js
 * 文件作用：在未配置真实模型时，提供本地演示版解读与答疑兜底逻辑。
 */

/**
 * 判断文本中包含了多少个关键词。
 * @param {string} text 需要分析的文本
 * @param {string[]} keywords 关键词列表
 * @returns {number}
 */
function countKeywordMatches(text, keywords) {
  return keywords.reduce((count, keyword) => {
    return text.includes(keyword) ? count + 1 : count;
  }, 0);
}

/**
 * 生成轻量级信号分析，帮助本地兜底结果更贴近用户输入。
 * @param {object} answers 用户追问答案
 * @returns {object}
 */
function analyzeSignals(answers) {
  const mergedText = [
    answers.topicType,
    answers.topicDetail,
    answers.timeMode,
    answers.timeDetail,
    answers.scenarioDetail,
    answers.extraDetail
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  const cautionScore = countKeywordMatches(mergedText, [
    '担心',
    '焦虑',
    '纠结',
    '犹豫',
    '风险',
    '压力',
    '拖',
    '冲突',
    '害怕',
    '不稳'
  ]);

  const actionScore = countKeywordMatches(mergedText, [
    '推进',
    '开始',
    '准备',
    '计划',
    '面试',
    '考试',
    '合作',
    '签约',
    '表白',
    '报名',
    '换工作'
  ]);

  const externalScore = countKeywordMatches(mergedText, [
    '对方',
    '领导',
    '老师',
    '家人',
    '朋友',
    '同事',
    '客户',
    '团队',
    '父母'
  ]);

  let trend = '先稳后动';

  if (cautionScore >= actionScore + 1) {
    trend = '偏稳';
  } else if (actionScore >= cautionScore + 2) {
    trend = '偏动';
  }

  return {
    cautionScore,
    actionScore,
    externalScore,
    trend
  };
}

/**
 * 根据趋势给出核心结果。
 * @param {object} answers 用户追问答案
 * @param {object} signals 信号分析结果
 * @returns {string}
 */
function buildCoreResult(answers, signals) {
  if (signals.trend === '偏稳') {
    return '这次卦意更偏稳，适合先把关键条件摸清，再小步推进，不适合仓促下重注。';
  }

  if (signals.trend === '偏动') {
    return '这次卦意偏动，只要前提条件基本到位，就可以主动推进，但节奏要稳，别一口气冲太满。';
  }

  if (answers.timeMode === 'specific') {
    return '这次卦意属于先稳后动型，时间点已经收拢得比较明确，先确认细节，再在合适节点出手会更顺。';
  }

  return '这次卦意属于先稳后动型，眼下更适合边观察边推进，先把小步试探做好，再考虑更大的动作。';
}

/**
 * 生成分段解析内容。
 * @param {object} answers 用户追问答案
 * @param {object} signals 信号分析结果
 * @returns {Array<{title: string, content: string}>}
 */
function buildAnalysisSections(answers, signals) {
  const stageAnalysis =
    signals.trend === '偏动'
      ? '从起意信息看，这件事并不是完全卡住，反而有“动起来才会更明朗”的味道，但前提是动作要有章法。'
      : signals.trend === '偏稳'
        ? '从起意信息看，这件事更像是在提醒你先稳住节奏，别急着把所有筹码一次性压上去。'
        : '从起意信息看，这件事不算纯好也不算纯坏，更像是一个“先看清、再推进”的过程题。';

  const timingAnalysis =
    answers.timeMode === 'specific'
      ? `你给了比较明确的时间点“${answers.timeDetail}”，说明这件事已经进入看时机的阶段。卦意更支持你在临近节点前把准备做扎实，而不是临门一脚再临时抱佛脚。`
      : '你更关注近期走势，说明眼下重点在方向感而不是一步定输赢。卦意倾向于让你先看反馈，再逐步加码，这样更稳。';

  const scenarioAnalysis =
    signals.externalScore >= 2
      ? '你描述的场景里，外部人和环境的影响比较明显，所以这件事不完全由你单方面决定。与其自己脑内开会，不如先把关键沟通做清楚。'
      : '你描述的场景里，主动权仍然有一部分在你手上。先把自己这边的节奏、优先级和真实诉求梳理清楚，判断会更准。';

  return [
    {
      title: '核心态势',
      content: stageAnalysis
    },
    {
      title: '时机判断',
      content: timingAnalysis
    },
    {
      title: '场景影响',
      content: scenarioAnalysis
    }
  ];
}

/**
 * 生成可落地建议。
 * @param {object} answers 用户追问答案
 * @param {object} signals 信号分析结果
 * @returns {string[]}
 */
function buildAdviceList(answers, signals) {
  const firstAdvice =
    signals.trend === '偏动'
      ? '先做一个成本可控的小动作试水，比如先沟通、先确认、先提交，而不是一上来就拉满期待。'
      : '先把决定这件事成败的关键条件列出来，逐项确认后再推进，会比靠情绪上头更稳。';

  const secondAdvice =
    answers.timeMode === 'specific'
      ? `围绕“${answers.timeDetail}”倒排准备节奏，给自己留出缓冲，不要把重要动作都堆到最后一天。`
      : '给自己设一个短周期观察点，比如 3 到 7 天后复盘一次，用实际反馈代替反复脑补。';

  const thirdAdvice =
    signals.externalScore >= 2
      ? '这件事和他人联动较多，关键在于信息同步到位。别让“我以为对方懂”成为剧情反转点。'
      : '这件事更考验你自己的判断一致性。先定一个最小可执行方案，别让自己在“想很多”和“做很少”之间打转。';

  return [firstAdvice, secondAdvice, thirdAdvice];
}

/**
 * 生成本地兜底解读。
 * @param {object} answers 用户追问答案
 * @returns {{coreResult: string, analysis: Array<{title: string, content: string}>, advice: string[]}}
 */
export function buildLocalInterpretation(answers) {
  const signals = analyzeSignals(answers);

  return {
    coreResult: buildCoreResult(answers, signals),
    analysis: buildAnalysisSections(answers, signals),
    advice: buildAdviceList(answers, signals)
  };
}

/**
 * 生成本地兜底答疑。
 * @param {object} params 参数对象
 * @param {object} params.reading 当前解读结果
 * @param {string} params.question 用户追问
 * @param {object} params.answers 用户追问答案
 * @returns {string}
 */
export function buildLocalFollowUp({ reading, question, answers }) {
  const normalizedQuestion = question.trim();

  if (/为什么|原因|依据/iu.test(normalizedQuestion)) {
    return `主要依据是你前面提供的事项、时间和场景信息。当前解读里最关键的判断是“${reading.coreResult}”——换成大白话，就是这件事更看重节奏、条件和外部反馈，不适合只凭一时情绪拍板。`;
  }

  if (/什么时候|时间|何时/iu.test(normalizedQuestion)) {
    if (answers.timeMode === 'specific' && answers.timeDetail) {
      return `你这次已经把时间点收拢到“${answers.timeDetail}”，更适合在那个节点前把准备做实，再看临近时的反馈决定力度。简单说：别等最后一刻临场开盲盒。`;
    }

    return '从这次信息看，重点不是“立刻冲”还是“彻底停”，而是先做小步试探。你可以先观察一个短周期反馈，再决定要不要继续加码。';
  }

  if (/怎么做|建议|注意|办法/iu.test(normalizedQuestion)) {
    return `如果只抓一条最实用的建议，那就是：${reading.advice?.[0] || '先把关键条件摸清，再决定是否推进。'} 再补一句，别让自己在“想很多”里打转，先做一个最小动作，往往更容易看到真反馈。`;
  }

  if (/要不要|能不能|适不适合|行不行/iu.test(normalizedQuestion)) {
    return `这次解读不是在说“绝对可以”或“绝对不行”，而是在提醒你别硬冲。更适合的做法是先确认条件、先看反馈，再决定要不要继续推进，这样更稳。`;
  }

  return `顺着这次解读往下看，核心还是“${reading.coreResult}”。如果你想让判断更具体，可以继续围绕时机、沟通对象、推进顺序来问，我会尽量用大白话帮你拆开。`;
}
