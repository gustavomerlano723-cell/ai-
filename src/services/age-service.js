/**
 * 文件名称：src/services/age-service.js
 * 文件作用：生辰年龄相关命理推算模块，包含年龄运势、本命年、流年运势等逻辑。
 */

/**
 * 生肖与地支对应
 */
const ZODIAC_MAP = {
  子: '鼠', 丑: '牛', 寅: '虎', 卯: '兔',
  辰: '龙', 巳: '蛇', 午: '马', 未: '羊',
  申: '猴', 酉: '鸡', 戌: '狗', 亥: '猪'
};

/**
 * 地支顺序
 */
const DIZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

/**
 * 天干
 */
const TIANGAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

/**
 * 五行与颜色对应
 */
const ELEMENT_COLORS = {
  '金': '白色、金色',
  '木': '绿色、青色',
  '水': '黑色、蓝色',
  '火': '红色、紫色',
  '土': '黄色、棕色'
};

/**
 * 五行与地支对应
 */
const DIZHI_ELEMENTS = {
  '子': '水', '丑': '土', '寅': '木', '卯': '木',
  '辰': '土', '巳': '火', '午': '火', '未': '土',
  '申': '金', '酉': '金', '戌': '土', '亥': '水'
};

/**
 * 根据年份获取生肖
 */
function getZodiac(year) {
  const index = (year - 4) % 12;
  return ZODIAC_MAP[DIZHI[index]];
}

/**
 * 获取本命年信息
 */
function getBenmingnian(birthYear, currentYear) {
  const birthZodiac = getZodiac(birthYear);
  const currentZodiac = getZodiac(currentYear);
  const age = currentYear - birthYear;
  
  let benmingnianInfo = null;
  
  if (birthZodiac === currentZodiac) {
    benmingnianInfo = {
      isCurrent: true,
      age,
      zodiac: birthZodiac,
      description: '正值本命年，犯太岁'
    };
  } else {
    // 计算下一个本命年
    let nextYear = currentYear;
    while (getZodiac(nextYear) !== birthZodiac) {
      nextYear++;
    }
    benmingnianInfo = {
      isCurrent: false,
      nextYear,
      nextAge: nextYear - birthYear,
      zodiac: birthZodiac,
      yearsRemaining: nextYear - currentYear
    };
  }
  
  return benmingnianInfo;
}

/**
 * 计算年龄运势
 */
function calculateAgeFortune(age) {
  const fortuneTypes = [
    { range: [0, 18], name: '成长运', description: '学业为主，打好基础' },
    { range: [19, 28], name: '青年运', description: '事业起步，感情发展' },
    { range: [29, 45], name: '鼎盛运', description: '事业巅峰，家庭稳固' },
    { range: [46, 60], name: '守成运', description: '稳中求进，传承发展' },
    { range: [61, Infinity], name: '颐养运', description: '享受生活，安享晚年' }
  ];
  
  return fortuneTypes.find(f => age >= f.range[0] && age <= f.range[1]) || fortuneTypes[0];
}

/**
 * 分析流年运势
 */
function analyzeYearlyFortune(birthYear, currentYear) {
  const yearGan = TIANGAN[(currentYear - 4) % 10];
  const yearZhi = DIZHI[(currentYear - 4) % 12];
  const yearElement = DIZHI_ELEMENTS[yearZhi];
  
  const birthZhi = DIZHI[(birthYear - 4) % 12];
  const birthElement = DIZHI_ELEMENTS[birthZhi];
  
  // 计算五行关系
  let relation = '';
  if (yearElement === birthElement) {
    relation = '比和，运势平顺';
  } else {
    const relations = {
      '金': { generates: '水', restricts: '木' },
      '木': { generates: '火', restricts: '土' },
      '水': { generates: '木', restricts: '火' },
      '火': { generates: '土', restricts: '金' },
      '土': { generates: '金', restricts: '水' }
    };
    
    if (relations[birthElement].generates === yearElement) {
      relation = '我生之，耗泄元气';
    } else if (relations[yearElement].generates === birthElement) {
      relation = '生我之，贵人相助';
    } else if (relations[birthElement].restricts === yearElement) {
      relation = '我克之，财星高照';
    } else {
      relation = '克我之，压力较大';
    }
  }
  
  return {
    yearGan,
    yearZhi,
    yearElement,
    zodiac: ZODIAC_MAP[yearZhi],
    relation,
    luckyColors: ELEMENT_COLORS[yearElement]
  };
}

/**
 * 获取年龄阶段特征
 */
function getAgeCharacteristics(age) {
  const characteristics = [];
  
  if (age < 20) {
    characteristics.push('青春年少，充满活力');
    characteristics.push('学习能力强，好奇心旺盛');
  } else if (age >= 20 && age < 30) {
    characteristics.push('事业起步，充满机遇');
    characteristics.push('感情生活丰富');
  } else if (age >= 30 && age < 40) {
    characteristics.push('事业上升期，责任加重');
    characteristics.push('家庭事业双丰收');
  } else if (age >= 40 && age < 50) {
    characteristics.push('事业稳定，经验丰富');
    characteristics.push('注重健康保养');
  } else if (age >= 50 && age < 60) {
    characteristics.push('功成名就，享受成果');
    characteristics.push('传承经验，培养后辈');
  } else {
    characteristics.push('安享晚年，心态平和');
    characteristics.push('注重养生，享受生活');
  }
  
  return characteristics;
}

/**
 * 构建生辰年龄解读
 */
export function buildAgeInterpretation(answers) {
  const birthYear = parseInt(answers.birthYear) || 1990;
  const birthMonth = parseInt(answers.birthMonth) || 1;
  const birthDay = parseInt(answers.birthDay) || 1;
  
  const today = new Date();
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth() + 1;
  const currentDay = today.getDate();
  
  // 计算年龄
  let age = currentYear - birthYear;
  if (currentMonth < birthMonth || (currentMonth === birthMonth && currentDay < birthDay)) {
    age--;
  }
  
  const zodiac = getZodiac(birthYear);
  const benmingnian = getBenmingnian(birthYear, currentYear);
  const ageFortune = calculateAgeFortune(age);
  const yearlyFortune = analyzeYearlyFortune(birthYear, currentYear);
  const characteristics = getAgeCharacteristics(age);
  
  const analysis = [];
  
  analysis.push({
    title: '基本信息',
    content: `生肖：${zodiac}；年龄：${age}岁；当前运势阶段：${ageFortune.name}`
  });
  
  if (benmingnian.isCurrent) {
    analysis.push({
      title: '本命年',
      content: `今年${age}岁，正值${zodiac}本命年，${benmingnian.description}，建议佩戴红色饰品化解`
    });
  } else {
    analysis.push({
      title: '本命年',
      content: `最近的${zodiac}本命年在${benmingnian.nextYear}年，届时${benmingnian.nextAge}岁，还有${benmingnian.yearsRemaining}年`
    });
  }
  
  analysis.push({
    title: '流年运势',
    content: `${currentYear}年${yearlyFortune.yearGan}${yearlyFortune.yearZhi}年，五行属${yearlyFortune.yearElement}；与命局关系：${yearlyFortune.relation}；幸运色：${yearlyFortune.luckyColors}`
  });
  
  analysis.push({
    title: '年龄特征',
    content: characteristics.join('；')
  });
  
  const advice = [
    `${ageFortune.description}`,
    `今年幸运色：${yearlyFortune.luckyColors}，可多穿戴`,
    benmingnian.isCurrent ? '本命年注意化解太岁，保持心态平和' : '距离下一个本命年还有' + benmingnian.yearsRemaining + '年',
    '年龄增长带来智慧，把握当下最重要'
  ];
  
  return {
    coreResult: `${zodiac}生肖，${age}岁，${ageFortune.name}，${currentYear}年${yearlyFortune.relation}`,
    analysis,
    advice
  };
}