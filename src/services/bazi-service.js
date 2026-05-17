/**
 * 文件名称：src/services/bazi-service.js
 * 文件作用：四柱八字算法模块，包含天干地支、十神、五行生克等核心逻辑
 */

// 天干
export const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

// 地支
export const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 天干五行
const TIANGAN_WUXING = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水'
};

// 地支五行
const DIZHI_WUXING = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木',
  '辰': '土', '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

// 天干阴阳
const TIANGAN_YINYANG = {
  '甲': '阳', '乙': '阴', '丙': '阳', '丁': '阴',
  '戊': '阳', '己': '阴', '庚': '阳', '辛': '阴',
  '壬': '阳', '癸': '阴'
};

// 地支阴阳
const DIZHI_YINYANG = {
  '子': '阳', '丑': '阴', '寅': '阳', '卯': '阴',
  '辰': '阳', '巳': '阴', '午': '阳', '未': '阴',
  '申': '阳', '酉': '阴', '戌': '阳', '亥': '阴'
};

// 十神定义（根据日主推导）
const SHISHEN_MAP = {
  '比肩': { sameWu: true, sameYin: true },
  '劫财': { sameWu: true, sameYin: false },
  '食神': { generate: true, sameYin: true },
  '伤官': { generate: true, sameYin: false },
  '正财': { restrain: true, sameYin: true },
  '偏财': { restrain: true, sameYin: false },
  '正官': { beRestrained: true, sameYin: true },
  '七杀': { beRestrained: true, sameYin: false },
  '正印': { beGenerated: true, sameYin: true },
  '偏印': { beGenerated: true, sameYin: false }
};

// 五行相生关系
const WUXING_GENERATE = {
  '木': '火',
  '火': '土',
  '土': '金',
  '金': '水',
  '水': '木'
};

// 五行相克关系
const WUXING_RESTRAIN = {
  '木': '土',
  '土': '水',
  '水': '火',
  '火': '金',
  '金': '木'
};

// 地支藏干
const DIZHI_CANGGAN = {
  '子': ['癸'],
  '丑': ['己', '辛', '癸'],
  '寅': ['甲', '丙', '戊'],
  '卯': ['乙'],
  '辰': ['戊', '乙', '癸'],
  '巳': ['丙', '戊', '庚'],
  '午': ['丁', '己'],
  '未': ['己', '丁', '乙'],
  '申': ['庚', '壬', '戊'],
  '酉': ['辛'],
  '戌': ['戊', '辛', '丁'],
  '亥': ['壬', '甲']
};

// 节气与月份对应
const SOLAR_TERMS = [
  { name: '立春', start: [2, 4], end: [2, 18] },
  { name: '惊蛰', start: [3, 5], end: [3, 20] },
  { name: '清明', start: [4, 4], end: [4, 19] },
  { name: '立夏', start: [5, 5], end: [5, 20] },
  { name: '芒种', start: [6, 5], end: [6, 20] },
  { name: '小暑', start: [7, 6], end: [7, 21] },
  { name: '立秋', start: [8, 7], end: [8, 22] },
  { name: '白露', start: [9, 7], end: [9, 22] },
  { name: '寒露', start: [10, 8], end: [10, 23] },
  { name: '立冬', start: [11, 7], end: [11, 22] },
  { name: '大雪', start: [12, 6], end: [12, 21] },
  { name: '小寒', start: [1, 5], end: [1, 20] }
];

/**
 * 获取年份对应的天干地支
 */
function getYearGanZhi(year) {
  const ganIndex = (year - 4) % 10;
  const zhiIndex = (year - 4) % 12;
  return { gan: TIANGAN[ganIndex], zhi: DIZHI[zhiIndex] };
}

/**
 * 获取月份对应的地支
 */
function getMonthZhi(month) {
  return DIZHI[(month + 11) % 12];
}

/**
 * 根据节气确定月干
 */
function getMonthGan(yearGan, monthZhi) {
  const monthIndex = DIZHI.indexOf(monthZhi);
  const yearGanIndex = TIANGAN.indexOf(yearGan);
  const monthGanIndex = (yearGanIndex * 2 + monthIndex + 1) % 10;
  return TIANGAN[monthGanIndex];
}

/**
 * 获取日干支（简化计算，使用查表法）
 */
function getDayGanZhi(year, month, day) {
  const baseDays = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let days = baseDays[month - 1] + day;
  if (month > 2 && isLeapYear(year)) {
    days++;
  }
  
  const baseDate = new Date(1900, 0, 1);
  const targetDate = new Date(year, month - 1, day);
  const diffDays = Math.floor((targetDate - baseDate) / (1000 * 60 * 60 * 24));
  
  const ganIndex = (diffDays + 9) % 10;
  const zhiIndex = (diffDays + 1) % 12;
  
  return { gan: TIANGAN[ganIndex], zhi: DIZHI[zhiIndex] };
}

/**
 * 判断闰年
 */
function isLeapYear(year) {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/**
 * 根据时辰获取时干支
 */
function getTimeGanZhi(dayGan, hour) {
  const timeIndex = Math.floor((hour + 1) / 2);
  const dayGanIndex = TIANGAN.indexOf(dayGan);
  const timeGanIndex = (dayGanIndex * 2 + timeIndex) % 10;
  const timeZhiIndex = timeIndex % 12;
  
  return { gan: TIANGAN[timeGanIndex], zhi: DIZHI[timeZhiIndex] };
}

/**
 * 计算十神
 */
function calculateShiShen(dayGan, otherGan) {
  const dayWu = TIANGAN_WUXING[dayGan];
  const dayYin = TIANGAN_YINYANG[dayGan];
  const otherWu = TIANGAN_WUXING[otherGan];
  const otherYin = TIANGAN_YINYANG[otherGan];
  
  // 比劫（同五行）
  if (dayWu === otherWu) {
    return dayYin === otherYin ? '比肩' : '劫财';
  }
  
  // 食伤（我生）
  if (WUXING_GENERATE[dayWu] === otherWu) {
    return dayYin === otherYin ? '食神' : '伤官';
  }
  
  // 财星（我克）
  if (WUXING_RESTRAIN[dayWu] === otherWu) {
    return dayYin === otherYin ? '正财' : '偏财';
  }
  
  // 官杀（克我）
  if (WUXING_RESTRAIN[otherWu] === dayWu) {
    return dayYin === otherYin ? '正官' : '七杀';
  }
  
  // 印星（生我）
  if (WUXING_GENERATE[otherWu] === dayWu) {
    return dayYin === otherYin ? '正印' : '偏印';
  }
  
  return '未知';
}

/**
 * 排盘主函数
 */
export function generateBazi(year, month, day, hour) {
  const yearGanZhi = getYearGanZhi(year);
  const monthZhi = getMonthZhi(month);
  const monthGan = getMonthGan(yearGanZhi.gan, monthZhi);
  const dayGanZhi = getDayGanZhi(year, month, day);
  const timeGanZhi = getTimeGanZhi(dayGanZhi.gan, hour);
  
  const bazi = {
    year: { gan: yearGanZhi.gan, zhi: yearGanZhi.zhi },
    month: { gan: monthGan, zhi: monthZhi },
    day: { gan: dayGanZhi.gan, zhi: dayGanZhi.zhi },
    time: { gan: timeGanZhi.gan, zhi: timeGanZhi.zhi }
  };
  
  // 计算十神
  const dayGan = dayGanZhi.gan;
  const shiShen = {
    year: calculateShiShen(dayGan, yearGanZhi.gan),
    month: calculateShiShen(dayGan, monthGan),
    day: calculateShiShen(dayGan, dayGanZhi.gan),
    time: calculateShiShen(dayGan, timeGanZhi.gan)
  };
  
  // 计算五行分布
  const wuxingCount = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
  
  [yearGanZhi.gan, monthGan, dayGanZhi.gan, timeGanZhi.gan].forEach(gan => {
    wuxingCount[TIANGAN_WUXING[gan]]++;
  });
  
  [yearGanZhi.zhi, monthZhi, dayGanZhi.zhi, timeGanZhi.zhi].forEach(zhi => {
    wuxingCount[DIZHI_WUXING[zhi]]++;
    // 地支藏干
    DIZHI_CANGGAN[zhi].forEach(cangGan => {
      wuxingCount[TIANGAN_WUXING[cangGan]]++;
    });
  });
  
  return {
    bazi,
    shiShen,
    wuxing: wuxingCount,
    riZhu: dayGan,
    riZhuWu: TIANGAN_WUXING[dayGan]
  };
}

/**
 * 分析五行强弱
 */
function analyzeWuxingStrength(wuxing) {
  const total = Object.values(wuxing).reduce((a, b) => a + b, 0);
  const avg = total / 5;
  
  const analysis = [];
  for (const [wu, count] of Object.entries(wuxing)) {
    const ratio = count / total;
    if (ratio > 0.25) {
      analysis.push(`${wu}旺`);
    } else if (ratio < 0.15) {
      analysis.push(`${wu}弱`);
    }
  }
  
  return analysis.length > 0 ? analysis.join('，') : '五行相对均衡';
}

/**
 * 生成四柱八字解读
 */
export function buildBaziInterpretation(answers) {
  const { year, month, day, hour } = parseBirthInfo(answers);
  
  if (!year || !month || !day) {
    return {
      coreResult: '请提供完整的出生信息以便解读',
      analysis: [],
      advice: []
    };
  }
  
  const baziResult = generateBazi(year, month, day, hour || 12);
  
  const coreResult = buildBaziCoreResult(baziResult);
  const analysis = buildBaziAnalysis(baziResult);
  const advice = buildBaziAdvice(baziResult, answers);
  
  return {
    coreResult,
    analysis,
    advice
  };
}

/**
 * 解析出生信息
 */
function parseBirthInfo(answers) {
  const birthStr = answers.birthInfo || '';
  const match = birthStr.match(/(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})[日号]?\s*(\d{1,2})?[点时]?/);
  
  if (match) {
    return {
      year: parseInt(match[1]),
      month: parseInt(match[2]),
      day: parseInt(match[3]),
      hour: match[4] ? parseInt(match[4]) : null
    };
  }
  
  return {
    year: answers.birthYear ? parseInt(answers.birthYear) : null,
    month: answers.birthMonth ? parseInt(answers.birthMonth) : null,
    day: answers.birthDay ? parseInt(answers.birthDay) : null,
    hour: answers.birthHour ? parseInt(answers.birthHour) : null
  };
}

/**
 * 构建核心结果
 */
function buildBaziCoreResult(bazi) {
  const { bazi: bazis, riZhu, riZhuWu, shiShen } = bazi;
  
  const yearStr = `${bazis.year.gan}${bazis.year.zhi}`;
  const monthStr = `${bazis.month.gan}${bazis.month.zhi}`;
  const dayStr = `${bazis.day.gan}${bazis.day.zhi}`;
  const timeStr = `${bazis.time.gan}${bazis.time.zhi}`;
  
  return `${riZhu}日生人，${riZhuWu}命。八字：${yearStr} ${monthStr} ${dayStr} ${timeStr}。十神分布：年${shiShen.year}、月${shiShen.month}、日${shiShen.day}、时${shiShen.time}。`;
}

/**
 * 构建分析内容
 */
function buildBaziAnalysis(bazi) {
  const { wuxing, riZhu, riZhuWu, shiShen } = bazi;
  const wuxingAnalysis = analyzeWuxingStrength(wuxing);
  
  const mainGod = determineMainGod(shiShen);
  
  return [
    {
      title: '五行分析',
      content: `日主${riZhu}属${riZhuWu}，整体${wuxingAnalysis}。`
    },
    {
      title: '十神格局',
      content: `月柱${shiShen.month}为核心十神，${describeShiShenRole(shiShen.month)}。`
    },
    {
      title: '格局要点',
      content: `${mainGod ? `以${mainGod}为用神方向，` : ''}需注意${getAttentionPoint(wuxing, shiShen)}。`
    }
  ];
}

/**
 * 确定主用神
 */
function determineMainGod(shiShen) {
  const mainShiShen = shiShen.month;
  
  if (['正官', '七杀'].includes(mainShiShen)) {
    return '印星';
  }
  if (['正印', '偏印'].includes(mainShiShen)) {
    return '财星';
  }
  if (['正财', '偏财'].includes(mainShiShen)) {
    return '比劫';
  }
  if (['比肩', '劫财'].includes(mainShiShen)) {
    return '官杀';
  }
  if (['食神', '伤官'].includes(mainShiShen)) {
    return '财星';
  }
  
  return null;
}

/**
 * 描述十神角色
 */
function describeShiShenRole(shiShen) {
  const descriptions = {
    '比肩': '代表同辈助力、朋友缘分',
    '劫财': '代表竞争压力、意外损耗',
    '食神': '代表才华发挥、福禄享受',
    '伤官': '代表创意表达、挑战权威',
    '正财': '代表正业收入、稳定财富',
    '偏财': '代表副业机会、意外之财',
    '正官': '代表事业地位、规矩约束',
    '七杀': '代表竞争挑战、权威压力',
    '正印': '代表学识智慧、贵人扶持',
    '偏印': '代表特殊天赋、孤独思考'
  };
  
  return descriptions[shiShen] || '影响整体格局';
}

/**
 * 获取注意事项
 */
function getAttentionPoint(wuxing, shiShen) {
  const attention = [];
  
  if (wuxing['火'] > wuxing['水'] * 2) {
    attention.push('火炎土燥，需水润调和');
  }
  if (wuxing['水'] > wuxing['土'] * 2) {
    attention.push('水旺泛滥，需土来止水');
  }
  if (wuxing['金'] > wuxing['火'] * 2) {
    attention.push('金多义冷，需火来锻炼');
  }
  if (wuxing['木'] > wuxing['金'] * 2) {
    attention.push('木盛需金，防过柔过直');
  }
  if (wuxing['土'] > wuxing['木'] * 2) {
    attention.push('土厚需木，防固执僵化');
  }
  
  if (shiShen.month === '七杀' && shiShen.day === '劫财') {
    attention.push('注意竞争中的人际关系');
  }
  
  return attention.length > 0 ? attention.join('；') : '整体格局较平衡';
}

/**
 * 构建建议
 */
function buildBaziAdvice(bazi, answers) {
  const { wuxing, riZhuWu } = bazi;
  const advice = [];
  
  // 五行平衡建议
  if (wuxing['金'] > 6) {
    advice.push('金气过盛，建议多接触火性事物（如红色、南方、热情活动）调和');
  } else if (wuxing['金'] < 2) {
    advice.push('金气偏弱，可适当增强金属性（如白色、西方、理性思考）');
  }
  
  if (wuxing['木'] > 6) {
    advice.push('木气过旺，建议增强金性（如金属饰品、果断决策）来制衡');
  } else if (wuxing['木'] < 2) {
    advice.push('木气不足，可多亲近自然、培养耐心与成长意识');
  }
  
  if (wuxing['水'] > 6) {
    advice.push('水气过盛，建议增强土性（如黄色、稳定环境）来稳定');
  } else if (wuxing['水'] < 2) {
    advice.push('水气偏弱，可多接触水元素、培养灵活思维');
  }
  
  if (wuxing['火'] > 6) {
    advice.push('火气过旺，建议增强水性（如黑色、北方、冷静处事）来降温');
  } else if (wuxing['火'] < 2) {
    advice.push('火气不足，可多参与社交、增强行动力');
  }
  
  if (wuxing['土'] > 6) {
    advice.push('土气过厚，建议增强木性（如绿色、创新思维）来疏通');
  } else if (wuxing['土'] < 2) {
    advice.push('土气偏弱，可注重积累、培养踏实作风');
  }
  
  // 补充通用建议
  if (advice.length === 0) {
    advice.push(`你是${riZhuWu}命之人，气质中和，建议顺势而为，保持平常心。`);
    advice.push('人生起伏正常，把握好关键节点即可。');
    advice.push('多关注内心感受，平衡好事业与生活。');
  } else if (advice.length === 1) {
    advice.push('整体格局不错，保持稳健心态最重要。');
    advice.push('抓住机会时也要注意风险控制。');
  }
  
  return advice.slice(0, 3);
}