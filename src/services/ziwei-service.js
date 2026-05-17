/**
 * 文件名称：src/services/ziwei-service.js
 * 文件作用：紫微斗数算法模块，包含星盘排盘、十四主星、四化飞星等核心逻辑。
 */

/**
 * 十四主星定义
 */
const MAIN_STARS = {
  ziwei: { name: '紫微', element: '土', nature: '贵', description: '帝王之星，尊贵权威' },
  tianji: { name: '天机', element: '木', nature: '智', description: '智慧之星，思维敏捷' },
  taiyang: { name: '太阳', element: '火', nature: '明', description: '光明之星，热情正直' },
  wuqu: { name: '武曲', element: '金', nature: '勇', description: '财星武星，刚毅果断' },
  tiantong: { name: '天同', element: '水', nature: '福', description: '福星，温和乐观' },
  lianzhen: { name: '廉贞', element: '火', nature: '烈', description: '次桃花，热情执着' },
  tianfu: { name: '天府', element: '土', nature: '库', description: '财库之星，稳重宽厚' },
  taiyin: { name: '太阴', element: '水', nature: '柔', description: '月亮之星，温柔聪慧' },
  tanlang: { name: '贪狼', element: '木', nature: '桃花', description: '欲望之星，多才多艺' },
  jumen: { name: '巨门', element: '水', nature: '暗', description: '口舌之星，善于辩论' },
  tianxiang: { name: '天相', element: '水', nature: '印', description: '印星，辅佐之才' },
  tianliang: { name: '天梁', element: '土', nature: '荫', description: '荫星，福寿双全' },
  qisha: { name: '七杀', element: '金', nature: '威', description: '威权之星，果断勇猛' },
  pojun: { name: '破军', element: '水', nature: '破', description: '变革之星，开创进取' }
};

/**
 * 十二宫位
 */
const PALACES = [
  '命宫', '兄弟宫', '夫妻宫', '子女宫', '财帛宫', '疾厄宫',
  '迁移宫', '交友宫', '事业宫', '田宅宫', '福德宫', '父母宫'
];

/**
 * 四化飞星规则（根据年干）
 */
const SI_HUA_RULES = {
  '甲': { lu: '廉贞', quan: '破军', ke: '武曲', ji: '太阳' },
  '乙': { lu: '天机', quan: '天梁', ke: '紫微', ji: '太阴' },
  '丙': { lu: '天同', quan: '天机', ke: '文昌', ji: '廉贞' },
  '丁': { lu: '太阴', quan: '天同', ke: '天机', ji: '巨门' },
  '戊': { lu: '贪狼', quan: '太阴', ke: '右弼', ji: '天机' },
  '己': { lu: '武曲', quan: '贪狼', ke: '天梁', ji: '天同' },
  '庚': { lu: '太阳', quan: '武曲', ke: '天府', ji: '太阴' },
  '辛': { lu: '巨门', quan: '太阳', ke: '文曲', ji: '文昌' },
  '壬': { lu: '天梁', quan: '紫微', ke: '左辅', ji: '武曲' },
  '癸': { lu: '破军', quan: '巨门', ke: '太阴', ji: '贪狼' }
};

/**
 * 天干
 */
const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 根据出生年份获取年干
 */
function getYearGan(year) {
  const index = (year - 4) % 10;
  return TIANGAN[index];
}

/**
 * 随机生成紫微斗数星盘
 */
function generateZiweiChart(birthYear) {
  const yearGan = getYearGan(birthYear);
  const sihua = SI_HUA_RULES[yearGan] || SI_HUA_RULES['甲'];
  
  const chart = {};
  const usedPositions = new Set();
  
  PALACES.forEach(place => {
    chart[place] = {
      mainStars: [],
      sihua: []
    };
  });
  
  // 随机分配十四主星到十二宫
  const starKeys = Object.keys(MAIN_STARS);
  const shuffledStars = [...starKeys].sort(() => Math.random() - 0.5);
  
  shuffledStars.forEach((starKey, index) => {
    const palaceIndex = index % 12;
    const palace = PALACES[palaceIndex];
    chart[palace].mainStars.push(MAIN_STARS[starKey]);
  });
  
  // 分配四化飞星
  Object.entries(sihua).forEach(([type, starName]) => {
    const randomIndex = Math.floor(Math.random() * 12);
    const palace = PALACES[randomIndex];
    const sihuaName = { lu: '化禄', quan: '化权', ke: '化科', ji: '化忌' }[type];
    chart[palace].sihua.push({ name: starName, type: sihuaName });
  });
  
  return {
    yearGan,
    sihua,
    chart
  };
}

/**
 * 分析命宫主星
 */
function analyzeLifePalace(chart) {
  const lifePalace = chart.chart['命宫'];
  const mainStars = lifePalace.mainStars;
  
  if (mainStars.length === 0) {
    return {
      mainStar: null,
      characteristic: '命宫无主星，需借对宫迁移宫之星曜',
      traits: []
    };
  }
  
  const primaryStar = mainStars[0];
  const traits = [];
  
  switch (primaryStar.name) {
    case '紫微':
      traits.push('性格高贵，有领导才能');
      traits.push('自尊心强，喜欢支配他人');
      traits.push('适合从事管理、政治等领域');
      break;
    case '天机':
      traits.push('聪明机智，思维敏捷');
      traits.push('善于谋划，适合动脑的工作');
      traits.push('好奇心强，但有时过于多虑');
      break;
    case '太阳':
      traits.push('性格开朗，热情正直');
      traits.push('乐于助人，有正义感');
      break;
    case '武曲':
      traits.push('性格刚毅，做事果断');
      traits.push('理财能力强，适合经商');
      break;
    case '天同':
      traits.push('性格温和，乐观豁达');
      traits.push('福气深厚，生活安逸');
      break;
    case '廉贞':
      traits.push('感情丰富，热情执着');
      traits.push('事业心强，追求完美');
      break;
    case '天府':
      traits.push('性格稳重，宽厚待人');
      traits.push('善于理财，有积蓄能力');
      break;
    case '太阴':
      traits.push('性格温柔，心思细腻');
      traits.push('直觉敏锐，富有艺术天赋');
      break;
    case '贪狼':
      traits.push('多才多艺，交际能力强');
      break;
    case '巨门':
      traits.push('口才出众，善于辩论');
      break;
    case '天相':
      traits.push('为人正直，善于辅佐他人');
      break;
    case '天梁':
      traits.push('性格清高，乐于助人');
      break;
    case '七杀':
      traits.push('性格刚强，做事果断');
      break;
    case '破军':
      traits.push('勇于创新，敢于变革');
      break;
    default:
      break;
  }
  
  return {
    mainStar: primaryStar,
    characteristic: `${primaryStar.name}坐命，${primaryStar.description}`,
    traits
  };
}

/**
 * 分析四化飞星
 */
function analyzeSiHua(chart) {
  const results = [];
  
  Object.entries(chart.chart).forEach(([palace, data]) => {
    data.sihua.forEach(sihua => {
      let effect = '';
      switch (sihua.type) {
        case '化禄':
          effect = `在${palace}化禄，主财运亨通、人际关系顺畅`;
          break;
        case '化权':
          effect = `在${palace}化权，主权力地位提升、决策能力增强`;
          break;
        case '化科':
          effect = `在${palace}化科，主学业进步、名声远播`;
          break;
        case '化忌':
          effect = `在${palace}化忌，主阻碍不顺、需多加留意`;
          break;
        default:
          break;
      }
      results.push(effect);
    });
  });
  
  return results;
}

/**
 * 构建紫微斗数解读
 */
export function buildZiweiInterpretation(answers) {
  const birthYear = parseInt(answers.birthYear) || new Date().getFullYear();
  const chart = generateZiweiChart(birthYear);
  const lifePalaceAnalysis = analyzeLifePalace(chart);
  const sihuaAnalysis = analyzeSiHua(chart);
  
  const analysis = [];
  
  if (lifePalaceAnalysis.mainStar) {
    analysis.push({
      title: '命宫主星分析',
      content: lifePalaceAnalysis.characteristic
    });
    
    analysis.push({
      title: '性格特质',
      content: lifePalaceAnalysis.traits.join('；')
    });
  }
  
  if (sihuaAnalysis.length > 0) {
    analysis.push({
      title: '四化飞星',
      content: sihuaAnalysis.join('；')
    });
  }
  
  const advice = [
    '紫微斗数显示您的命局具有独特的天赋和潜能',
    '善用自身优势，把握机遇，定能有所成就',
    '遇事宜三思而后行，尤其在化忌所在宫位相关事务上'
  ];
  
  return {
    coreResult: `${chart.yearGan}年生人，${lifePalaceAnalysis.mainStar?.name || '群星'}坐命`,
    analysis,
    advice
  };
}