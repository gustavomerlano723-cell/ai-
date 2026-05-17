/**
 * 文件名称：src/services/liuyao-service.js
 * 文件作用：六爻算法模块，包含卦象生成、变爻解析、卦辞匹配等逻辑
 */

// 八卦名称
export const BAGUA_NAMES = {
  '乾': '乾', '兑': '兑', '离': '离', '震': '震',
  '巽': '巽', '坎': '坎', '艮': '艮', '坤': '坤'
};

// 八卦符号（二进制表示）
const BAGUA_SYMBOLS = {
  '000': '坤', '001': '艮', '010': '坎', '011': '巽',
  '100': '震', '101': '离', '110': '兑', '111': '乾'
};

// 卦变规则：老阴变阳，老阳变阴
const YAO_CHANGE = {
  '6': { original: '阴', changed: '阳', isOld: true },
  '9': { original: '阳', changed: '阴', isOld: true },
  '8': { original: '阴', changed: '阴', isOld: false },
  '7': { original: '阳', changed: '阳', isOld: false }
};

// 六十四卦信息
const SIXTY_FOUR_GUAS = {
  '000000': { name: '坤为地', upper: '坤', lower: '坤', description: '柔顺包容，厚德载物' },
  '000001': { name: '地雷复', upper: '坤', lower: '震', description: '阳气初生，反复复苏' },
  '000010': { name: '地水师', upper: '坤', lower: '坎', description: '险中有顺，师出有名' },
  '000011': { name: '地风升', upper: '坤', lower: '巽', description: '顺势上升，积累成长' },
  '000100': { name: '地山谦', upper: '坤', lower: '艮', description: '谦虚有度，以退为进' },
  '000101': { name: '地火明夷', upper: '坤', lower: '离', description: '光明受损，韬光养晦' },
  '000110': { name: '地泽临', upper: '坤', lower: '兑', description: '以上临下，施恩布德' },
  '000111': { name: '地天泰', upper: '坤', lower: '乾', description: '阴阳相交，通泰和谐' },
  '001000': { name: '艮为山', upper: '艮', lower: '艮', description: '静止如山，守正不进' },
  '001001': { name: '艮震颐', upper: '艮', lower: '震', description: '颐养之道，自求口实' },
  '001010': { name: '艮坎蹇', upper: '艮', lower: '坎', description: '前路艰险，进退两难' },
  '001011': { name: '艮巽渐', upper: '艮', lower: '巽', description: '循序渐进，渐入佳境' },
  '001100': { name: '艮艮', upper: '艮', lower: '艮', description: '重艮守静，止于至善' },
  '001101': { name: '艮离旅', upper: '艮', lower: '离', description: '羁旅在外，谨慎行事' },
  '001110': { name: '艮兑咸', upper: '艮', lower: '兑', description: '感应相交，情感相通' },
  '001111': { name: '艮天大畜', upper: '艮', lower: '乾', description: '积小成大，畜养待时' },
  '010000': { name: '坎为水', upper: '坎', lower: '坎', description: '险阻重重，流水不争先' },
  '010001': { name: '坎震解', upper: '坎', lower: '震', description: '解除困难，春雷破冰' },
  '010010': { name: '坎坎', upper: '坎', lower: '坎', description: '重险在前，慎行守中' },
  '010011': { name: '坎巽涣', upper: '坎', lower: '巽', description: '涣散离乱，顺势化解' },
  '010100': { name: '坎艮蒙', upper: '坎', lower: '艮', description: '童蒙求告，启蒙教育' },
  '010101': { name: '坎离未济', upper: '坎', lower: '离', description: '事未完成，继续努力' },
  '010110': { name: '坎兑节', upper: '坎', lower: '兑', description: '节制有度，适可而止' },
  '010111': { name: '坎天水讼', upper: '坎', lower: '乾', description: '争讼不息，慎始慎终' },
  '011000': { name: '巽为风', upper: '巽', lower: '巽', description: '随风而动，顺势而为' },
  '011001': { name: '巽震恒', upper: '巽', lower: '震', description: '长久之道，恒守不易' },
  '011010': { name: '巽坎井', upper: '巽', lower: '坎', description: '井养不穷，修德惠民' },
  '011011': { name: '巽巽', upper: '巽', lower: '巽', description: '随风巽入，谦逊受益' },
  '011100': { name: '巽艮蛊', upper: '巽', lower: '艮', description: '整治腐败，革故鼎新' },
  '011101': { name: '巽离鼎', upper: '巽', lower: '离', description: '革故立新，烹饪成新' },
  '011110': { name: '巽兑大过', upper: '巽', lower: '兑', description: '过中求正，矫枉过正' },
  '011111': { name: '巽天风姤', upper: '巽', lower: '乾', description: '相遇之时，阴阳交感' },
  '100000': { name: '震为雷', upper: '震', lower: '震', description: '雷声震动，奋发有为' },
  '100001': { name: '震震', upper: '震', lower: '震', description: '震惊百里，谨慎行事' },
  '100010': { name: '震坎屯', upper: '震', lower: '坎', description: '初创艰难，屯积待发' },
  '100011': { name: '震巽益', upper: '震', lower: '巽', description: '损上益下，施利于民' },
  '100100': { name: '震艮小过', upper: '震', lower: '艮', description: '小有过越，适度而为' },
  '100101': { name: '震离丰', upper: '震', lower: '离', description: '雷电交加，丰盛壮大' },
  '100110': { name: '震兑归妹', upper: '震', lower: '兑', description: '少女从长男，婚姻之道' },
  '100111': { name: '震天雷无妄', upper: '震', lower: '乾', description: '不妄动，守正出奇' },
  '101000': { name: '离为火', upper: '离', lower: '离', description: '光明普照，依附柔顺' },
  '101001': { name: '离震噬嗑', upper: '离', lower: '震', description: '咬合整治，去除障碍' },
  '101010': { name: '离坎既济', upper: '离', lower: '坎', description: '阴阳和谐，大功告成' },
  '101011': { name: '离巽家人', upper: '离', lower: '巽', description: '家人和睦，女正位乎内' },
  '101100': { name: '离艮贲', upper: '离', lower: '艮', description: '文饰美化，礼仪之道' },
  '101101': { name: '离离', upper: '离', lower: '离', description: '重明丽正，光明相继' },
  '101110': { name: '离兑睽', upper: '离', lower: '兑', description: '乖异背离，求同存异' },
  '101111': { name: '离天火同人', upper: '离', lower: '乾', description: '与人同心，大同世界' },
  '110000': { name: '兑为泽', upper: '兑', lower: '兑', description: '泽水交融，喜悦和悦' },
  '110001': { name: '兑震随', upper: '兑', lower: '震', description: '随从相随，顺势而为' },
  '110010': { name: '兑坎困', upper: '兑', lower: '坎', description: '困于水中，守正待时' },
  '110011': { name: '兑巽中孚', upper: '兑', lower: '巽', description: '诚信立身，孚信于人' },
  '110100': { name: '兑艮损', upper: '兑', lower: '艮', description: '损下益上，损刚益柔' },
  '110101': { name: '兑离革', upper: '兑', lower: '离', description: '变革创新，顺天应人' },
  '110110': { name: '兑兑', upper: '兑', lower: '兑', description: '泽水相临，和悦相处' },
  '110111': { name: '兑天夬', upper: '兑', lower: '乾', description: '决断果断，去除小人' },
  '111000': { name: '乾为天', upper: '乾', lower: '乾', description: '刚健中正，自强不息' },
  '111001': { name: '乾震大壮', upper: '乾', lower: '震', description: '阳气大壮，盛极而长' },
  '111010': { name: '乾坎需', upper: '乾', lower: '坎', description: '需待之时，耐心等待' },
  '111011': { name: '乾巽小畜', upper: '乾', lower: '巽', description: '小有所畜，积蓄力量' },
  '111100': { name: '乾艮遯', upper: '乾', lower: '艮', description: '适时退避，明哲保身' },
  '111101': { name: '乾离大有', upper: '乾', lower: '离', description: '大有收获，柔得尊位' },
  '111110': { name: '乾兑履', upper: '乾', lower: '兑', description: '履道坦坦，慎行守礼' },
  '111111': { name: '乾乾', upper: '乾', lower: '乾', description: '纯阳刚健，自强不息' }
};

// 卦辞摘要
const GUACI_SUMMARY = {
  '坤为地': '坤卦象征大地，柔顺包容。做事宜谦逊，厚积薄发。',
  '地雷复': '复卦象征阳气复苏，机会重现。适合重新开始。',
  '地水师': '师卦象征军队，需有领导才能，团结协作。',
  '地风升': '升卦象征上升，稳步发展，顺势而为。',
  '地山谦': '谦卦象征谦虚，以退为进，终有所成。',
  '地火明夷': '明夷卦象征光明受损，宜韬光养晦，等待时机。',
  '地泽临': '临卦象征以上临下，施恩布德，管理有道。',
  '地天泰': '泰卦象征通泰和谐，诸事顺利，把握良机。',
  '艮为山': '艮卦象征静止，宜守静不进，静观其变。',
  '艮震颐': '颐卦象征颐养，自求口实，修身养性。',
  '艮坎蹇': '蹇卦象征艰险，进退两难，宜坚守待援。',
  '艮巽渐': '渐卦象征渐进，循序渐进，终成正果。',
  '艮艮': '重艮卦，宜静不宜动，守正不进。',
  '艮离旅': '旅卦象征羁旅，在外谨慎，适应环境。',
  '艮兑咸': '咸卦象征感应，情感相通，以诚相待。',
  '艮天大畜': '大畜卦象征蓄养，积小成大，待时而动。',
  '坎为水': '坎卦象征险阻，流水不争先，谨慎前行。',
  '坎震解': '解卦象征解除，困难将消，把握时机。',
  '坎坎': '重坎卦，险阻重重，慎行守中。',
  '坎巽涣': '涣卦象征涣散，顺势化解，重聚人心。',
  '坎艮蒙': '蒙卦象征童蒙，启蒙学习，虚心求教。',
  '坎离未济': '未济卦象征事未完成，继续努力，终会成功。',
  '坎兑节': '节卦象征节制，适可而止，不宜过度。',
  '坎天水讼': '讼卦象征争讼，慎始慎终，避免争端。',
  '巽为风': '巽卦象征风，随风而动，顺势而为。',
  '巽震恒': '恒卦象征长久，坚守不易，持之以恒。',
  '巽坎井': '井卦象征井养，修德惠民，惠而不费。',
  '巽巽': '重巽卦，随风巽入，谦逊受益。',
  '巽艮蛊': '蛊卦象征腐败，整治革新，革故鼎新。',
  '巽离鼎': '鼎卦象征鼎新，革故立新，烹饪成新。',
  '巽兑大过': '大过卦象征过中，矫枉过正，过犹不及。',
  '巽天风姤': '姤卦象征相遇，阴阳交感，把握机遇。',
  '震为雷': '震卦象征雷，奋发有为，行动果断。',
  '震震': '重震卦，震惊百里，谨慎行事。',
  '震坎屯': '屯卦象征初创，艰难起步，屯积待发。',
  '震巽益': '益卦象征增益，损上益下，施利于民。',
  '震艮小过': '小过卦象征小过，适度而为，不过分。',
  '震离丰': '丰卦象征丰盛，雷电交加，壮大之时。',
  '震兑归妹': '归妹卦象征婚姻，少女从长男，正配之道。',
  '震天雷无妄': '无妄卦象征不妄动，守正出奇，不贪图。',
  '离为火': '离卦象征火，光明普照，依附柔顺。',
  '离震噬嗑': '噬嗑卦象征咬合，整治障碍，去除弊害。',
  '离坎既济': '既济卦象征完成，大功告成，守成不易。',
  '离巽家人': '家人卦象征家庭，和睦相处，女正位乎内。',
  '离艮贲': '贲卦象征文饰，礼仪之道，美化自身。',
  '离离': '重离卦，重明丽正，光明相继。',
  '离兑睽': '睽卦象征乖异，求同存异，化解分歧。',
  '离天火同人': '同人卦象征同心，与人同心，大同世界。',
  '兑为泽': '兑卦象征泽，和悦相处，喜悦沟通。',
  '兑震随': '随卦象征随从，顺势而为，善随人后。',
  '兑坎困': '困卦象征困厄，守正待时，终会脱困。',
  '兑巽中孚': '中孚卦象征诚信，立身之本，孚信于人。',
  '兑艮损': '损卦象征损益，损下益上，量力而行。',
  '兑离革': '革卦象征变革，顺天应人，勇于革新。',
  '兑兑': '重兑卦，泽水相临，和悦相处。',
  '兑天夬': '夬卦象征决断，果断行事，去除小人。',
  '乾为天': '乾卦象征天，刚健中正，自强不息。',
  '乾震大壮': '大壮卦象征壮大，阳气方盛，顺势而行。',
  '乾坎需': '需卦象征需待，耐心等待，时机成熟。',
  '乾巽小畜': '小畜卦象征小蓄，积蓄力量，小有所成。',
  '乾艮遯': '遯卦象征退避，适时而退，明哲保身。',
  '乾离大有': '大有卦象征大有，柔得尊位，收获丰厚。',
  '乾兑履': '履卦象征履道，慎行守礼，脚踏实地。',
  '乾乾': '重乾卦，纯阳刚健，自强不息。'
};

/**
 * 随机生成六爻
 */
function generateSixYaos() {
  const yaos = [];
  for (let i = 0; i < 6; i++) {
    const random = Math.random();
    if (random < 0.25) {
      yaos.push('6'); // 老阴
    } else if (random < 0.5) {
      yaos.push('9'); // 老阳
    } else if (random < 0.75) {
      yaos.push('8'); // 少阴
    } else {
      yaos.push('7'); // 少阳
    }
  }
  return yaos;
}

/**
 * 从六爻生成卦符
 */
function yaosToSymbol(yaos) {
  return yaos.map(yao => YAO_CHANGE[yao].original === '阳' ? '1' : '0').join('');
}

/**
 * 生成变卦符号
 */
function generateChangedSymbol(yaos) {
  return yaos.map(yao => {
    const change = YAO_CHANGE[yao];
    return change.isOld ? (change.changed === '阳' ? '1' : '0') : (change.original === '阳' ? '1' : '0');
  }).join('');
}

/**
 * 获取变爻位置
 */
function getChangePositions(yaos) {
  const positions = [];
  yaos.forEach((yao, index) => {
    if (YAO_CHANGE[yao].isOld) {
      positions.push(6 - index); // 从下往上数
    }
  });
  return positions;
}

/**
 * 生成六爻卦象
 */
export function generateLiuyao() {
  const yaos = generateSixYaos();
  const originalSymbol = yaosToSymbol(yaos);
  const changedSymbol = generateChangedSymbol(yaos);
  const changePositions = getChangePositions(yaos);
  
  const originalGua = SIXTY_FOUR_GUAS[originalSymbol];
  const changedGua = changePositions.length > 0 ? SIXTY_FOUR_GUAS[changedSymbol] : null;
  
  return {
    yaos,
    originalGua,
    changedGua,
    changePositions,
    hasChanged: changePositions.length > 0
  };
}

/**
 * 生成六爻解读
 */
export function buildLiuyaoInterpretation(answers) {
  const liuyaoResult = generateLiuyao();
  
  const coreResult = buildLiuyaoCoreResult(liuyaoResult);
  const analysis = buildLiuyaoAnalysis(liuyaoResult);
  const advice = buildLiuyaoAdvice(liuyaoResult, answers);
  
  return {
    coreResult,
    analysis,
    advice
  };
}

/**
 * 构建核心结果
 */
function buildLiuyaoCoreResult(liuyao) {
  const { originalGua, changedGua, hasChanged, yaos } = liuyao;
  
  let result = `得卦：${originalGua.name}。`;
  
  if (hasChanged) {
    result += ` 变卦：${changedGua.name}。`;
  }
  
  result += ` ${originalGua.description}。`;
  
  return result;
}

/**
 * 构建分析内容
 */
function buildLiuyaoAnalysis(liuyao) {
  const { originalGua, changedGua, changePositions, hasChanged } = liuyao;
  
  const analysis = [];
  
  // 本卦分析
  analysis.push({
    title: '本卦解读',
    content: GUACI_SUMMARY[originalGua.name] || originalGua.description
  });
  
  // 变爻分析
  if (hasChanged && changePositions.length > 0) {
    analysis.push({
      title: '变爻提示',
      content: `${changePositions.join('、')}爻发动，预示事情将有变化。${changedGua ? `变卦${changedGua.name}象征${changedGua.description}` : ''}`
    });
  } else {
    analysis.push({
      title: '卦象状态',
      content: '卦象稳定，无明显变动趋势，宜静观其变。'
    });
  }
  
  // 上下卦关系
  analysis.push({
    title: '卦象结构',
    content: `${originalGua.upper}为上卦，${originalGua.lower}为下卦。${describeGuaRelation(originalGua.upper, originalGua.lower)}`
  });
  
  return analysis;
}

/**
 * 描述卦象关系
 */
function describeGuaRelation(upper, lower) {
  const relations = {
    '乾': {
      '乾': '纯阳相叠，刚健有力',
      '坤': '天地交泰，阴阳和谐',
      '震': '天雷互动，奋发向上',
      '巽': '天风相随，柔顺进取',
      '坎': '天险在上，需待时机',
      '离': '天火同辉，光明普照',
      '艮': '天山遁隐，适时退避',
      '兑': '天泽施予，恩泽万物'
    },
    '坤': {
      '乾': '地天相交，泰然处之',
      '坤': '纯阴相叠，厚德载物',
      '震': '地雷震动，阳气复苏',
      '巽': '地风上升，渐进成长',
      '坎': '地水师众，团结协作',
      '离': '地火明夷，韬光养晦',
      '艮': '地山谦退，以柔克刚',
      '兑': '地泽临下，施恩布德'
    },
    '震': {
      '乾': '雷天大壮，阳气方盛',
      '坤': '雷地豫乐，顺时而动',
      '震': '重雷相震，谨慎行事',
      '巽': '雷风相薄，奋发增益',
      '坎': '雷水解险，解除困难',
      '离': '雷火丰隆，丰盛壮大',
      '艮': '雷山小过，适度而行',
      '兑': '雷泽归妹，婚姻之道'
    },
    '巽': {
      '乾': '风天小畜，积蓄力量',
      '坤': '风地观瞻，观察形势',
      '震': '风雷相益，相得益彰',
      '巽': '重风相巽，谦逊受益',
      '坎': '风水涣散，顺势化解',
      '离': '风火家人，和睦相处',
      '艮': '风山蛊坏，整治革新',
      '兑': '风泽中孚，诚信立身'
    },
    '坎': {
      '乾': '水天需待，耐心等待',
      '坤': '水地比和，亲比相助',
      '震': '水雷屯聚，初创艰难',
      '巽': '水风井养，修德惠民',
      '坎': '重水相险，慎行守中',
      '离': '水火既济，大功告成',
      '艮': '水山蹇阻，进退维艰',
      '兑': '水泽节止，适可而止'
    },
    '离': {
      '乾': '火天大有，收获丰厚',
      '坤': '火地晋升，光明上升',
      '震': '火雷噬嗑，整治障碍',
      '巽': '火风鼎新，革故立新',
      '坎': '火水未济，继续努力',
      '离': '重火相明，光明相继',
      '艮': '火山贲饰，礼仪之道',
      '兑': '火泽睽异，求同存异'
    },
    '艮': {
      '乾': '山天畜养，积小成大',
      '坤': '山地剥蚀，顺势而退',
      '震': '山雷颐养，修身养性',
      '巽': '山风渐进，循序渐进',
      '坎': '山水蒙昧，启蒙教育',
      '离': '山火贲饰，美化自身',
      '艮': '重山相止，守静不进',
      '兑': '山泽咸感，情感相通'
    },
    '兑': {
      '乾': '泽天决断，果断行事',
      '坤': '泽地萃聚，汇聚英才',
      '震': '泽雷随从，顺势而为',
      '巽': '泽风大过，矫枉过正',
      '坎': '泽水困厄，守正待时',
      '离': '泽火革变，勇于革新',
      '艮': '泽山损益，量力而行',
      '兑': '重泽相悦，和悦相处'
    }
  };
  
  return relations[upper]?.[lower] || '上下卦相互配合，共同作用';
}

/**
 * 构建建议
 */
function buildLiuyaoAdvice(liuyao, answers) {
  const { originalGua, changedGua, hasChanged } = liuyao;
  
  const advice = [];
  
  // 根据卦名给出针对性建议
  const guaAdvice = {
    '坤为地': ['保持谦逊，厚积薄发', '多听取他人意见', '做事要有耐心'],
    '地雷复': ['抓住机会重新开始', '从小事做起', '保持信心'],
    '地水师': ['注重团队协作', '明确领导核心', '师出要有名'],
    '地风升': ['顺势而为，稳步上升', '积累实力', '把握时机'],
    '地山谦': ['以退为进', '谦虚待人', '低调行事'],
    '地火明夷': ['暂时隐藏锋芒', '等待最佳时机', '暗中积蓄力量'],
    '地泽临': ['多施恩于人', '善于管理', '以身作则'],
    '地天泰': ['把握良机', '保持和谐', '顺势而为'],
    '艮为山': ['静观其变', '守正不进', '三思而后行'],
    '艮震颐': ['注重养生', '修身养性', '自食其力'],
    '艮坎蹇': ['坚守正道', '等待援助', '谨慎前行'],
    '艮巽渐': ['循序渐进', '稳步发展', '水到渠成'],
    '艮艮': ['保持静止', '不宜妄动', '静观时机'],
    '艮离旅': ['谨慎行事', '适应环境', '灵活应变'],
    '艮兑咸': ['以诚相待', '增进沟通', '相互理解'],
    '艮天大畜': ['积累实力', '待时而动', '厚积薄发'],
    '坎为水': ['谨慎前行', '耐心等待', '流水不争先'],
    '坎震解': ['抓住机会解决困难', '主动出击', '破除障碍'],
    '坎坎': ['步步为营', '稳扎稳打', '慎行守中'],
    '坎巽涣': ['顺势化解分歧', '重新凝聚人心', '灵活应对'],
    '坎艮蒙': ['虚心学习', '寻求指导', '打好基础'],
    '坎离未济': ['继续努力', '坚持到底', '终将成功'],
    '坎兑节': ['适可而止', '节制有度', '知足常乐'],
    '坎天水讼': ['避免争端', '慎始慎终', '协商解决'],
    '巽为风': ['顺势而为', '灵活应变', '善于沟通'],
    '巽震恒': ['持之以恒', '坚守信念', '保持恒心'],
    '巽坎井': ['修德惠民', '乐于助人', '积累福报'],
    '巽巽': ['保持谦逊', '随风而动', '灵活处事'],
    '巽艮蛊': ['勇于革新', '整治弊端', '破旧立新'],
    '巽离鼎': ['革故鼎新', '创新发展', '与时俱进'],
    '巽兑大过': ['把握分寸', '避免过度', '过犹不及'],
    '巽天风姤': ['把握相遇机会', '积极交往', '广结善缘'],
    '震为雷': ['果断行动', '奋发有为', '雷厉风行'],
    '震震': ['震惊警惕', '谨慎行事', '防患未然'],
    '震坎屯': ['克服困难', '稳步推进', '厚积薄发'],
    '震巽益': ['助人为乐', '互惠互利', '共同发展'],
    '震艮小过': ['适度而为', '留有余地', '不过分'],
    '震离丰': ['抓住机遇壮大', '乘势而上', '把握火候'],
    '震兑归妹': ['把握婚姻时机', '慎重选择', '注重缘分'],
    '震天雷无妄': ['不妄动', '守正出奇', '不贪图'],
    '离为火': ['保持光明', '积极向上', '热情待人'],
    '离震噬嗑': ['破除障碍', '整治弊端', '清除阻力'],
    '离坎既济': ['珍惜成果', '守成不易', '居安思危'],
    '离巽家人': ['重视家庭', '和睦相处', '内外和谐'],
    '离艮贲': ['注重礼仪', '美化自身', '提升修养'],
    '离离': ['保持光明', '持续发展', '发扬光大'],
    '离兑睽': ['求同存异', '化解矛盾', '包容不同'],
    '离天火同人': ['与人同心', '团结合作', '共创大业'],
    '兑为泽': ['和悦待人', '善于沟通', '广结善缘'],
    '兑震随': ['顺势而为', '善于跟随', '把握时机'],
    '兑坎困': ['坚守正道', '等待时机', '终会脱困'],
    '兑巽中孚': ['诚信为本', '信守承诺', '立身之本'],
    '兑艮损': ['量力而行', '懂得取舍', '有舍有得'],
    '兑离革': ['勇于变革', '顺应时代', '破旧立新'],
    '兑兑': ['保持和悦', '友好相处', '营造和谐'],
    '兑天夬': ['果断决策', '清除障碍', '勇往直前'],
    '乾为天': ['自强不息', '刚健有为', '积极进取'],
    '乾震大壮': ['顺势壮大', '把握良机', '乘势而上'],
    '乾坎需': ['耐心等待', '养精蓄锐', '时机成熟'],
    '乾巽小畜': ['积累力量', '小有所成', '稳步前进'],
    '乾艮遯': ['适时退避', '明哲保身', '以退为进'],
    '乾离大有': ['把握机遇', '收获成果', '保持谦虚'],
    '乾兑履': ['脚踏实地', '谨慎行事', '遵循礼仪'],
    '乾乾': ['自强不息', '勇往直前', '持续精进']
  };
  
  const baseAdvice = guaAdvice[originalGua.name] || ['保持平常心', '顺势而为', '把握时机'];
  advice.push(...baseAdvice);
  
  // 如果有变卦，增加变卦建议
  if (hasChanged && changedGua) {
    const changedAdvice = guaAdvice[changedGua.name] || [];
    if (changedAdvice.length > 0) {
      advice[2] = `变卦提示：${changedAdvice[0]}`;
    }
  }
  
  return advice.slice(0, 3);
}