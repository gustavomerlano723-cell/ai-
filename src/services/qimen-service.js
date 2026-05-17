/**
 * 文件名称：src/services/qimen-service.js
 * 文件作用：奇门遁甲算法模块，包含九宫排盘、八门九星、三奇六仪等逻辑。
 */

/**
 * 九宫格配置
 */
const PALACES = [
  { name: '坎一宫', position: '北方', element: '水' },
  { name: '坤二宫', position: '西南', element: '土' },
  { name: '震三宫', position: '东方', element: '木' },
  { name: '巽四宫', position: '东南', element: '木' },
  { name: '中五宫', position: '中央', element: '土' },
  { name: '乾六宫', position: '西北', element: '金' },
  { name: '兑七宫', position: '西方', element: '金' },
  { name: '艮八宫', position: '东北', element: '土' },
  { name: '离九宫', position: '南方', element: '火' }
];

/**
 * 八门
 */
const GATES = [
  { name: '休门', nature: '吉', description: '休息、安宁' },
  { name: '生门', nature: '吉', description: '生长、发展' },
  { name: '伤门', nature: '凶', description: '伤害、争斗' },
  { name: '杜门', nature: '平', description: '阻塞、隐藏' },
  { name: '景门', nature: '平', description: '光明、文书' },
  { name: '死门', nature: '凶', description: '死亡、结束' },
  { name: '惊门', nature: '凶', description: '惊恐、口舌' },
  { name: '开门', nature: '吉', description: '开启、事业' }
];

/**
 * 九星
 */
const STARS = [
  { name: '天蓬', nature: '凶', description: '贪婪、盗贼' },
  { name: '天任', nature: '吉', description: '仁慈、忠厚' },
  { name: '天冲', nature: '凶', description: '冲动、冲突' },
  { name: '天辅', nature: '吉', description: '辅佐、文星' },
  { name: '天英', nature: '凶', description: '刚烈、火灾' },
  { name: '天芮', nature: '凶', description: '疾病、阻碍' },
  { name: '天柱', nature: '凶', description: '破坏、口舌' },
  { name: '天心', nature: '吉', description: '智慧、医疗' },
  { name: '天禽', nature: '吉', description: '稳重、权威' }
];

/**
 * 三奇
 */
const SAN_QI = ['乙', '丙', '丁'];

/**
 * 六仪
 */
const LIU_YI = ['戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 天干
 */
const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 地支
 */
const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/**
 * 随机生成奇门遁甲盘
 */
function generateQimenChart() {
  const chart = [];
  
  // 随机打乱配置
  const shuffledGates = [...GATES].sort(() => Math.random() - 0.5);
  const shuffledStars = [...STARS].sort(() => Math.random() - 0.5);
  const shuffledYiQi = [...SAN_QI, ...LIU_YI].sort(() => Math.random() - 0.5);
  
  PALACES.forEach((palace, index) => {
    chart.push({
      ...palace,
      gate: shuffledGates[index % 8],
      star: shuffledStars[index],
      yiQi: shuffledYiQi[index],
      isCurrent: index === Math.floor(Math.random() * 9)
    });
  });
  
  return chart;
}

/**
 * 分析格局
 */
function analyzePattern(chart) {
  const patterns = [];
  
  chart.forEach(palace => {
    if (palace.isCurrent) {
      patterns.push(`当前时干落${palace.name}`);
      
      if (palace.gate.nature === '吉') {
        patterns.push(`${palace.gate.name}为吉门，主顺利`);
      } else if (palace.gate.nature === '凶') {
        patterns.push(`${palace.gate.name}为凶门，需谨慎`);
      }
      
      if (palace.star.nature === '吉') {
        patterns.push(`${palace.star.name}吉星相助，事半功倍`);
      } else {
        patterns.push(`${palace.star.name}凶星临照，需化解`);
      }
    }
  });
  
  return patterns;
}

/**
 * 分析八门状态
 */
function analyzeGates(chart) {
  const gateAnalysis = [];
  
  chart.forEach(palace => {
    if (palace.gate.nature === '吉') {
      gateAnalysis.push(`${palace.name}得${palace.gate.name}，${palace.gate.description}`);
    }
  });
  
  return gateAnalysis;
}

/**
 * 获取应期建议
 */
function getTimingAdvice(chart) {
  const currentPalace = chart.find(p => p.isCurrent);
  if (!currentPalace) return [];
  
  const advices = [];
  
  switch (currentPalace.position) {
    case '北方':
      advices.push('宜向北行，北方有利');
      break;
    case '南方':
      advices.push('宜向南行，南方有利');
      break;
    case '东方':
      advices.push('宜向东行，东方有利');
      break;
    case '西方':
      advices.push('宜向西行，西方有利');
      break;
    default:
      break;
  }
  
  return advices;
}

/**
 * 构建奇门遁甲解读
 */
export function buildQimenInterpretation(answers) {
  const chart = generateQimenChart();
  const patterns = analyzePattern(chart);
  const gateAnalysis = analyzeGates(chart);
  const timingAdvice = getTimingAdvice(chart);
  
  const analysis = [];
  
  if (patterns.length > 0) {
    analysis.push({
      title: '当前格局',
      content: patterns.join('；')
    });
  }
  
  if (gateAnalysis.length > 0) {
    analysis.push({
      title: '八门分析',
      content: gateAnalysis.join('；')
    });
  }
  
  const currentPalace = chart.find(p => p.isCurrent);
  const advice = [
    ...timingAdvice,
    `${currentPalace?.name || '当前宫位'}显示${currentPalace?.star?.description || ''}`,
    '奇门遁甲显示当前时机有利，请把握机遇',
    '如遇凶门，可通过调整方位化解'
  ];
  
  return {
    coreResult: `时干落宫：${currentPalace?.name || '未知'}，${currentPalace?.gate?.name || ''}${currentPalace?.star?.name || ''}`,
    analysis,
    advice
  };
}